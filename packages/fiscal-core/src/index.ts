// ═══════════════════════════════════════════════════════════════
// fiscal-core — Barrel Export
// ═══════════════════════════════════════════════════════════════

// Constants
export { TAX_RULES_2024, TAX_RULES_BY_YEAR, ZERO } from './constants/taxConstants.js'
export type { TaxRules, TaxBracket, INSSBracket, CapitalGainsBracket } from './constants/taxConstants.js'

// Types
export { MONTHS } from './types/fiscal.types.js'
export type {
    Month, MonthlyValues, DeductionBreakdown,
    FinalResult, InstallmentResult, CalculationStep,
    RiskSeverity, RiskFlag,
} from './types/fiscal.types.js'

export type {
    DeclarationState, Taxpayer, Dependent,
    IncomePJ, IncomePF, ExemptIncomeData,
    MedicalExpense, EducationExpense, DonationData,
    Deductions, VariableIncomeMonth, VariableIncome,
    Asset, Debt, ForeignIncome,
} from './types/declarationState.js'

// Pipeline
export {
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
} from './fiscalEngine/pipeline.js'

// Validators
export { validateCPF, formatCPF, maskCPF } from './validators/cpfValidator.js'
export { validateCNPJ, formatCNPJ } from './validators/cnpjValidator.js'
export {
    checkObligatoriness,
    createEmptyObligatorinessInput,
} from './validators/obligatorinessValidator.js'
export type { ObligatorinessInput, ObligatorinessResult } from './validators/obligatorinessValidator.js'

// Risk Engine
export { analyzeRisk, buildRiskContext, RISK_RULES } from './riskEngine/riskEngine.js'
