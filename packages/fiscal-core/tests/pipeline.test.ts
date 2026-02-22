// ═══════════════════════════════════════════════════════════════
// Pipeline Tests — Case Base João da Silva + Edge Cases
// ═══════════════════════════════════════════════════════════════
import { describe, it, expect } from 'vitest'
import { Decimal } from 'decimal.js'
import { TAX_RULES_2024, ZERO } from '../src/constants/taxConstants'
import {
    step1_aggregateGrossIncome,
    step2_calculateCompleteDeductions,
    step3_calculateTaxBase,
    step4_applyProgressiveTax,
    step5_applyTaxCredits,
    step6_aggregateWithheldTax,
    step7_calculateFinalBalance,
    step8_calculateSimplifiedModel,
    step9_compareAndSelectOptimal,
    step10_calculateInstallments,
    calculateThirteenthTaxSummary,
    runFullPipeline,
} from '../src/fiscalEngine/pipeline'
import type { DeclarationState } from '../src/types/declarationState'
import type { DonationData } from '../src/types/declarationState'

const rules = TAX_RULES_2024

// ── Test fixture: João da Silva ───────────────────────────────
function createJoaoFixture(): DeclarationState {
    return {
        taxYear: 2024,
        status: 'DRAFT',
        taxpayer: {
            cpf: '12345678909', name: 'João da Silva',
            birthDate: '1985-03-15', state: 'SP',
            occupation: 'CLT', isOver65: false,
        },
        dependents: [{
            cpf: '98765432100', name: 'Maria da Silva',
            birthDate: '2014-01-14', relationship: 'CHILD',
            hasOwnIncome: false, isAlreadyDeclaredElsewhere: false,
        }],
        incomePJ: [{
            cnpj: '12345678000199', companyName: 'Empresa X',
            taxableIncome: new Decimal('84000.00'),
            withheldTax: new Decimal('8400.00'),
            thirteenthSalary: new Decimal('7000.00'),
            withheldTaxOnThirteenth: new Decimal('700.00'),
            inssContribution: new Decimal('7786.02'),
        }],
        incomePF: [],
        exemptIncome: {
            savingsIncome: ZERO, lciLcaIncome: ZERO, criCraIncome: ZERO,
            dividendsIncome: ZERO, fgtsIncome: ZERO, severanceIncome: ZERO,
            alimonyReceived: ZERO, retirementExempt: ZERO,
            inheritanceReceived: ZERO, lifeInsurance: ZERO,
            scholarshipIncome: ZERO, otherExempt: [],
        },
        deductions: {
            medicalExpenses: [
                { providerName: 'Unimed', providerCPFOrCNPJ: '12345678000100', amount: new Decimal('6000.00'), type: 'plan' },
                { providerName: 'Dr. Silva', providerCPFOrCNPJ: '12345678901', amount: new Decimal('800.00'), type: 'consult' },
            ],
            educationExpenses: [{
                beneficiaryName: 'João', beneficiaryCPF: '12345678909',
                institution: 'USP', amount: new Decimal('9000.00'),
            }],
            pgblContributions: ZERO,
            alimonyPaid: ZERO,
            hasAlimonyJudicialOrder: false,
            donations: {
                childFund: ZERO, elderlyFund: ZERO,
                pronon: ZERO, pronas: ZERO,
                culture: ZERO, sport: ZERO,
            },
        },
        variableIncome: {
            swingTrade: [], dayTrade: [], fiis: [], bdrs: [], etfs: [],
        },
        assets: [],
        debts: [],
    }
}

// ═══════════════════════════════════════════════════════════════
// CASE BASE — João da Silva 2024
// ═══════════════════════════════════════════════════════════════
describe('Motor Fiscal — Caso Base João da Silva 2024 (V4)', () => {
    const baseInput = createJoaoFixture()

    it('STEP 1: renda bruta = R$84.000,00 (SEM 13º)', () => {
        const gross = step1_aggregateGrossIncome(baseInput, rules)
        expect(gross.toFixed(2)).toBe('84000.00')
    })

    it('STEP 2: deduções totais = R$20.422,60', () => {
        const { total, deductions } = step2_calculateCompleteDeductions(
            baseInput, new Decimal('84000.00'), rules
        )
        expect(deductions.inss.toFixed(2)).toBe('7786.02')
        expect(deductions.dependents.toFixed(2)).toBe('2275.08')
        expect(deductions.health.toFixed(2)).toBe('6800.00')
        expect(deductions.education.toFixed(2)).toBe('3561.50')
        expect(deductions.pgbl.toFixed(2)).toBe('0.00')
        expect(deductions.alimony.toFixed(2)).toBe('0.00')
        expect(total.toFixed(2)).toBe('20422.60')
    })

    it('STEP 3: base de cálculo = R$63.577,40', () => {
        const base = step3_calculateTaxBase(new Decimal('84000'), new Decimal('20422.60'))
        expect(base.toFixed(2)).toBe('63577.40')
    })

    it('STEP 4: imposto bruto = R$6.742,81 (tabela 2024 CORRETA)', () => {
        const tax = step4_applyProgressiveTax(new Decimal('63577.40'), rules)
        expect(tax.toFixed(2)).toBe('6742.81')
    })

    it('STEP 6: IRRF retido (SEM 13º) = R$8.400,00', () => {
        const withheld = step6_aggregateWithheldTax(baseInput)
        expect(withheld.toFixed(2)).toBe('8400.00')
    })

    it('STEP 7: RESTITUIÇÃO de R$1.657,19', () => {
        const result = step7_calculateFinalBalance(
            new Decimal('6742.81'), new Decimal('8400.00'), rules
        )
        expect(result.type).toBe('REFUND')
        expect(result.amount.toFixed(2)).toBe('1657.19')
    })

    it('STEP 8: modelo simplificado = R$7.739,02', () => {
        const tax = step8_calculateSimplifiedModel(new Decimal('84000.00'), rules)
        expect(tax.toFixed(2)).toBe('7739.02')
    })

    it('STEP 9: modelo completo é mais vantajoso', () => {
        const optimal = step9_compareAndSelectOptimal(
            new Decimal('6742.81'), new Decimal('7739.02')
        )
        expect(optimal).toBe('complete')
    })

    it('13º salário excluído da base mas registrado', () => {
        const summary = calculateThirteenthTaxSummary(baseInput)
        expect(summary.totalThirteenth.toFixed(2)).toBe('7000.00')
        expect(summary.totalWithheldOnThirteenth.toFixed(2)).toBe('700.00')
    })

    it('runFullPipeline produz resultado correto', () => {
        const result = runFullPipeline(baseInput, rules)
        expect(result.grossIncome.toFixed(2)).toBe('84000.00')
        expect(result.totalDeductions.toFixed(2)).toBe('20422.60')
        expect(result.taxBase.toFixed(2)).toBe('63577.40')
        expect(result.grossTaxComplete.toFixed(2)).toBe('6742.81')
        expect(result.completeResult.type).toBe('REFUND')
        expect(result.completeResult.amount.toFixed(2)).toBe('1657.19')
        expect(result.optimalModel).toBe('complete')
    })
})

// ═══════════════════════════════════════════════════════════════
// TABELA PROGRESSIVA — Todas as faixas
// ═══════════════════════════════════════════════════════════════
describe('Tabela Progressiva 2024 — Faixas Individuais', () => {
    it('Faixa 1: Isento (até R$26.963,20)', () => {
        expect(step4_applyProgressiveTax(new Decimal('26963.20'), rules).toFixed(2)).toBe('0.00')
        expect(step4_applyProgressiveTax(new Decimal('0'), rules).toFixed(2)).toBe('0.00')
        expect(step4_applyProgressiveTax(new Decimal('15000'), rules).toFixed(2)).toBe('0.00')
    })

    it('Faixa 2: 7,5% (R$26.963,21 a R$33.919,80)', () => {
        // R$30.000 × 0.075 - R$2.022,24 = R$2.250 - R$2.022,24 = R$227,76
        expect(step4_applyProgressiveTax(new Decimal('30000.00'), rules).toFixed(2)).toBe('227.76')
    })

    it('Faixa 3: 15% (R$33.919,81 a R$45.012,60)', () => {
        // R$40.000 × 0.15 - R$4.566,23 = R$6.000 - R$4.566,23 = R$1.433,77
        expect(step4_applyProgressiveTax(new Decimal('40000.00'), rules).toFixed(2)).toBe('1433.77')
    })

    it('Faixa 4: 22,5% (R$45.012,61 a R$55.976,16)', () => {
        // R$50.000 × 0.225 - R$7.942,17 = R$11.250 - R$7.942,17 = R$3.307,83
        expect(step4_applyProgressiveTax(new Decimal('50000.00'), rules).toFixed(2)).toBe('3307.83')
    })

    it('Faixa 5: 27,5% (acima de R$55.976,16)', () => {
        // R$100.000 × 0.275 - R$10.740,98 = R$27.500 - R$10.740,98 = R$16.759,02
        expect(step4_applyProgressiveTax(new Decimal('100000.00'), rules).toFixed(2)).toBe('16759.02')
    })
})

// ═══════════════════════════════════════════════════════════════
// EDGE CASES
// ═══════════════════════════════════════════════════════════════
describe('Edge Cases', () => {
    it('quota mínima: imposto < R$10 não é cobrado', () => {
        const result = step7_calculateFinalBalance(
            new Decimal('8408.00'), new Decimal('8400.00'), rules
        )
        expect(result.type).toBe('EXEMPT')
        expect(result.amount.toFixed(2)).toBe('0.00')
        expect(result.note).toContain('R$10')
    })

    it('imposto = R$0,00 → sem cobrança', () => {
        const result = step7_calculateFinalBalance(ZERO, ZERO, rules)
        expect(result.type).toBe('REFUND')
        expect(result.amount.toFixed(2)).toBe('0.00')
    })

    it('parcelamento: R$400 = 8 quotas de R$50', () => {
        const inst = step10_calculateInstallments(new Decimal('400'), rules)
        expect(inst.installments).toBe(8)
        expect(inst.quotaValue.toFixed(2)).toBe('50.00')
    })

    it('parcelamento: R$100 = 2 quotas de R$50', () => {
        const inst = step10_calculateInstallments(new Decimal('100'), rules)
        expect(inst.installments).toBe(2)
        expect(inst.quotaValue.toFixed(2)).toBe('50.00')
    })

    it('parcelamento: R$49,99 = 1 quota (abaixo do mínimo de R$50)', () => {
        const inst = step10_calculateInstallments(new Decimal('49.99'), rules)
        expect(inst.installments).toBe(1)
        expect(inst.quotaValue.toFixed(2)).toBe('49.99')
    })

    it('parcelamento: R$0 → sem parcelamento', () => {
        const inst = step10_calculateInstallments(ZERO, rules)
        expect(inst.installments).toBe(0)
    })

    it('educação dedução é truncada no limite', () => {
        const state = createJoaoFixture()
        state.deductions.educationExpenses = [{
            beneficiaryName: 'J', beneficiaryCPF: '123', institution: 'USP',
            amount: new Decimal('50000'),
        }]
        const { deductions } = step2_calculateCompleteDeductions(
            state, new Decimal('84000'), rules
        )
        expect(deductions.education.toFixed(2)).toBe('3561.50')
    })

    it('PGBL truncado em 12% da renda bruta', () => {
        const state = createJoaoFixture()
        state.deductions.pgblContributions = new Decimal('50000')
        const { deductions } = step2_calculateCompleteDeductions(
            state, new Decimal('84000'), rules
        )
        // 12% of 84000 = 10080
        expect(deductions.pgbl.toFixed(2)).toBe('10080.00')
    })

    it('base de cálculo nunca é negativa', () => {
        const base = step3_calculateTaxBase(new Decimal('1000'), new Decimal('50000'))
        expect(base.toFixed(2)).toBe('0.00')
    })

    it('modelo simplificado com desconto máximo R$17.640', () => {
        // Income = R$200.000 → 20% = R$40.000 → cap at R$17.640
        const tax = step8_calculateSimplifiedModel(new Decimal('200000'), rules)
        // Base = 200000 - 17640 = 182360
        // 182360 × 0.275 - 10740.98 = 50149 - 10740.98 = 39408.02
        expect(tax.toFixed(2)).toBe('39408.02')
    })

    it('step5: créditos de doação limitados', () => {
        const state = createJoaoFixture()
        state.deductions.donations = {
            childFund: new Decimal('100000'), elderlyFund: ZERO,
            pronon: ZERO, pronas: ZERO, culture: ZERO, sport: ZERO,
        }
        // grossTax = R$6742.81, childFund limited to 3% = 202.2843
        const netTax = step5_applyTaxCredits(new Decimal('6742.81'), state, rules)
        // 6742.81 - 202.2843 = 6540.5257 → rounds to 6540.53
        expect(Number(netTax.toFixed(2))).toBeCloseTo(6540.53, 1)
    })
})
