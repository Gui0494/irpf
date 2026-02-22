// ═══════════════════════════════════════════════════════════════
// IRPF Calculation Pipeline — 10 Steps
// All calculations use Decimal.js for fiscal precision
// ═══════════════════════════════════════════════════════════════
import { Decimal } from 'decimal.js'
import { ZERO } from '../constants/taxConstants.js'
import type { TaxRules, TaxBracket } from '../constants/taxConstants.js'
import type { DeclarationState } from '../types/declarationState.js'
import type { FinalResult, InstallmentResult, DeductionBreakdown } from '../types/fiscal.types.js'
import { MONTHS } from '../types/fiscal.types.js'

// ─────────────────────────────────────────────────────────────
// STEP 1: Aggregate gross taxable income
// 13º salary EXCLUDED (exclusive source taxation)
// ─────────────────────────────────────────────────────────────
export function step1_aggregateGrossIncome(
    state: DeclarationState, _rules: TaxRules
): Decimal {
    // PJ income — WITHOUT thirteenthSalary
    const pjIncome = state.incomePJ.reduce(
        (sum, s) => sum.plus(s.taxableIncome), ZERO
    )

    // PF income — sum all monthly values
    const pfIncome = state.incomePF.reduce(
        (sum, s) => MONTHS.reduce(
            (mSum, month) => mSum.plus(s.monthlyValues[month] ?? ZERO), sum
        ), ZERO
    )

    // Dependent income adds to taxpayer's base
    const dependentIncome = state.dependents
        .filter(d => d.hasOwnIncome && d.ownIncomeAmount)
        .reduce((sum, d) => sum.plus(d.ownIncomeAmount!), ZERO)

    // Variable income (only positive results)
    const variableIncome = [
        ...state.variableIncome.swingTrade,
        ...state.variableIncome.dayTrade,
        ...state.variableIncome.fiis,
        ...state.variableIncome.bdrs,
        ...state.variableIncome.etfs,
    ].reduce(
        (sum, m) => m.netResult.gt(ZERO) ? sum.plus(m.netResult) : sum, ZERO
    )

    // Foreign income
    const foreignIncome = state.foreignIncome?.financialApplications ?? ZERO

    return pjIncome.plus(pfIncome).plus(dependentIncome).plus(variableIncome).plus(foreignIncome)
}

// ─────────────────────────────────────────────────────────────
// STEP 2: Calculate complete model deductions
// ─────────────────────────────────────────────────────────────
export function step2_calculateCompleteDeductions(
    state: DeclarationState, grossIncome: Decimal, rules: TaxRules
): { deductions: DeductionBreakdown; total: Decimal } {
    const inss = state.incomePJ.reduce(
        (sum, s) => sum.plus(s.inssContribution), ZERO
    )

    const dependents = rules.DEPENDENT_DEDUCTION.times(state.dependents.length)

    // Medical: no limit
    const health = state.deductions.medicalExpenses.reduce(
        (sum, e) => sum.plus(e.amount), ZERO
    )

    // Education: capped per person
    const education = state.deductions.educationExpenses.reduce(
        (sum, e) => sum.plus(Decimal.min(e.amount, rules.EDUCATION_LIMIT)), ZERO
    )

    // PGBL: 12% of gross income
    const pgblLimit = grossIncome.times(rules.PGBL_LIMIT_RATE)
    const pgbl = Decimal.min(state.deductions.pgblContributions, pgblLimit)

    const alimony = state.deductions.alimonyPaid

    const total = inss.plus(dependents).plus(health).plus(education).plus(pgbl).plus(alimony)

    return {
        deductions: { inss, dependents, health, education, pgbl, alimony },
        total,
    }
}

// ─────────────────────────────────────────────────────────────
// STEP 3: Calculate tax base
// ─────────────────────────────────────────────────────────────
export function step3_calculateTaxBase(
    grossIncome: Decimal, totalDeductions: Decimal
): Decimal {
    return Decimal.max(ZERO, grossIncome.minus(totalDeductions))
}

// ─────────────────────────────────────────────────────────────
// STEP 4: Apply progressive tax table
// ─────────────────────────────────────────────────────────────
export function step4_applyProgressiveTax(
    taxBase: Decimal, rules: TaxRules
): Decimal {
    const bracket = rules.PROGRESSIVE_TABLE.find((b: TaxBracket) => taxBase.lte(b.max))
    if (!bracket || bracket.rate.eq(ZERO)) return ZERO
    return taxBase.times(bracket.rate).minus(bracket.deduction).toDecimalPlaces(2)
}

// ─────────────────────────────────────────────────────────────
// STEP 5: Apply tax credits (donations)
// ─────────────────────────────────────────────────────────────
export function step5_applyTaxCredits(
    grossTax: Decimal, state: DeclarationState, rules: TaxRules
): Decimal {
    if (grossTax.lte(ZERO)) return ZERO

    const d = state.deductions.donations

    const childElderlyCredit = Decimal.min(
        d.childFund.plus(d.elderlyFund),
        grossTax.times(rules.DONATION_LIMITS.CHILD_ELDERLY_FUND)
    )

    const proCredit = Decimal.min(
        d.pronon.plus(d.pronas),
        grossTax.times(rules.DONATION_LIMITS.PRONON_PRONAS)
    )

    const cultureCredit = Decimal.min(
        d.culture.plus(d.sport),
        grossTax.times(rules.DONATION_LIMITS.CULTURE_SPORT)
    )

    const totalCredit = childElderlyCredit.plus(proCredit).plus(cultureCredit)
    return Decimal.max(ZERO, grossTax.minus(totalCredit))
}

// ─────────────────────────────────────────────────────────────
// STEP 6: Aggregate withheld tax
// 13th salary IRRF EXCLUDED
// ─────────────────────────────────────────────────────────────
export function step6_aggregateWithheldTax(
    state: DeclarationState
): Decimal {
    const irrfPJ = state.incomePJ.reduce(
        (sum, s) => sum.plus(s.withheldTax), ZERO
    )

    const irrfPF = state.incomePF.reduce(
        (sum, s) => MONTHS.reduce(
            (mSum, m) => mSum.plus(s.carnetLeaoPaid[m] ?? ZERO), sum
        ), ZERO
    )

    return irrfPJ.plus(irrfPF)
}

// ─────────────────────────────────────────────────────────────
// STEP 7: Calculate final balance (with R$10 minimum)
// ─────────────────────────────────────────────────────────────
export function step7_calculateFinalBalance(
    taxDue: Decimal, withheldTax: Decimal, rules: TaxRules
): FinalResult {
    const balance = taxDue.minus(withheldTax)

    // Tax < R$10 is not collected (art. 68 Lei 9.430/96)
    if (balance.gt(ZERO) && balance.lt(rules.MINIMUM_TAX_THRESHOLD)) {
        return {
            balance: ZERO,
            type: 'EXEMPT',
            amount: ZERO,
            note: 'Imposto < R$10,00 — não há cobrança (art. 68 Lei 9.430/96)',
        }
    }

    return {
        balance,
        type: balance.gt(ZERO) ? 'TAX_DUE' : 'REFUND',
        amount: balance.abs(),
    }
}

// ─────────────────────────────────────────────────────────────
// STEP 8: Simplified model tax
// ─────────────────────────────────────────────────────────────
export function step8_calculateSimplifiedModel(
    grossIncome: Decimal, rules: TaxRules
): Decimal {
    const discount = Decimal.min(
        grossIncome.times(rules.SIMPLIFIED_DISCOUNT_RATE),
        rules.SIMPLIFIED_DISCOUNT_MAX
    )
    const taxBase = Decimal.max(ZERO, grossIncome.minus(discount))
    return step4_applyProgressiveTax(taxBase, rules)
}

// ─────────────────────────────────────────────────────────────
// STEP 9: Compare and select optimal model
// ─────────────────────────────────────────────────────────────
export function step9_compareAndSelectOptimal(
    completeTaxDue: Decimal, simplifiedTaxDue: Decimal
): 'complete' | 'simplified' {
    return completeTaxDue.lte(simplifiedTaxDue) ? 'complete' : 'simplified'
}

// ─────────────────────────────────────────────────────────────
// STEP 10: Calculate installments
// ─────────────────────────────────────────────────────────────
export function step10_calculateInstallments(
    taxDue: Decimal, rules: TaxRules
): InstallmentResult {
    if (taxDue.lte(ZERO)) {
        return { installments: 0, quotaValue: ZERO, note: 'Sem imposto a pagar' }
    }
    if (taxDue.lt(rules.MINIMUM_TAX_THRESHOLD)) {
        return { installments: 0, quotaValue: ZERO, note: 'Imposto < R$10,00' }
    }

    const maxByQuota = taxDue.div(rules.INSTALLMENT.MIN_QUOTA).floor().toNumber()
    const installments = Math.min(rules.INSTALLMENT.MAX_INSTALLMENTS, Math.max(1, maxByQuota))
    const quotaValue = taxDue.div(installments).toDecimalPlaces(2, Decimal.ROUND_CEIL)

    return {
        installments,
        quotaValue,
        note: installments > 1
            ? `${installments} quotas de R$${quotaValue.toFixed(2)} (2ª em diante: juros SELIC + 1%)`
            : `Quota única de R$${quotaValue.toFixed(2)} até ${rules.INSTALLMENT.FIRST_DUE_DATE}`,
    }
}

// ─────────────────────────────────────────────────────────────
// 13th Salary — Exclusive taxation summary
// ─────────────────────────────────────────────────────────────
export function calculateThirteenthTaxSummary(
    state: DeclarationState
): { totalThirteenth: Decimal; totalWithheldOnThirteenth: Decimal } {
    const totalThirteenth = state.incomePJ.reduce(
        (sum, s) => sum.plus(s.thirteenthSalary), ZERO
    )
    const totalWithheldOnThirteenth = state.incomePJ.reduce(
        (sum, s) => sum.plus(s.withheldTaxOnThirteenth), ZERO
    )
    return { totalThirteenth, totalWithheldOnThirteenth }
}

// ─────────────────────────────────────────────────────────────
// Full pipeline execution
// ─────────────────────────────────────────────────────────────
export function runFullPipeline(state: DeclarationState, rules: TaxRules) {
    // Step 1
    const grossIncome = step1_aggregateGrossIncome(state, rules)

    // Step 2 — Complete model deductions
    const { deductions, total: totalDeductions } = step2_calculateCompleteDeductions(state, grossIncome, rules)

    // Step 3
    const taxBase = step3_calculateTaxBase(grossIncome, totalDeductions)

    // Step 4
    const grossTaxComplete = step4_applyProgressiveTax(taxBase, rules)

    // Step 5
    const netTaxComplete = step5_applyTaxCredits(grossTaxComplete, state, rules)

    // Step 6
    const withheldTax = step6_aggregateWithheldTax(state)

    // Step 7 — Complete model result
    const completeResult = step7_calculateFinalBalance(netTaxComplete, withheldTax, rules)

    // Step 8 — Simplified model
    const grossTaxSimplified = step8_calculateSimplifiedModel(grossIncome, rules)
    const simplifiedResult = step7_calculateFinalBalance(grossTaxSimplified, withheldTax, rules)

    // Step 9 — Optimal model
    const optimalModel = step9_compareAndSelectOptimal(netTaxComplete, grossTaxSimplified)

    // Step 10 — Installments (only for tax due)
    const finalResult = optimalModel === 'complete' ? completeResult : simplifiedResult
    const finalTaxDue = optimalModel === 'complete' ? netTaxComplete : grossTaxSimplified
    const installments = step10_calculateInstallments(
        finalResult.type === 'TAX_DUE' ? finalResult.amount : ZERO,
        rules
    )

    // 13th salary summary
    const thirteenth = calculateThirteenthTaxSummary(state)

    return {
        grossIncome,
        deductions,
        totalDeductions,
        taxBase,
        grossTaxComplete,
        netTaxComplete,
        withheldTax,
        completeResult,
        grossTaxSimplified,
        simplifiedResult,
        optimalModel,
        finalResult,
        finalTaxDue,
        installments,
        thirteenth,
    }
}
