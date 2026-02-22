// ═══════════════════════════════════════════════════════════════
// Obligatoriness Validator — IN RFB 2.255/2025
// Checks 11 criteria for mandatory declaration
// ═══════════════════════════════════════════════════════════════
import { Decimal } from 'decimal.js'
import { TAX_RULES_2024 } from '../constants/taxConstants.js'

const ZERO = new Decimal('0')
const LIMITS = TAX_RULES_2024.OBLIGATORINESS

export type ObligatorinessInput = {
    taxableIncome: Decimal
    exemptIncome: Decimal
    totalAssets: Decimal
    ruralGrossRevenue: Decimal
    capitalGains: boolean
    stockOperations: Decimal
    stockProfitTaxable: boolean
    becameResident: boolean
    hasOffshoreEntities: boolean
    hasTrust: boolean
    updatedPropertyValue: boolean
    foreignFinancialIncome: boolean
}

export type ObligatorinessResult = {
    isObligated: boolean
    reasons: string[]
}

export function checkObligatoriness(input: ObligatorinessInput): ObligatorinessResult {
    const reasons: string[] = []

    if (input.taxableIncome.gt(LIMITS.TAXABLE_INCOME))
        reasons.push('Rend. tributáveis > R$33.888,00 (art. 2º, I)')

    if (input.exemptIncome.gt(LIMITS.EXEMPT_INCOME))
        reasons.push('Rend. isentos/não-tributáveis > R$200.000,00 (art. 2º, II)')

    if (input.capitalGains)
        reasons.push('Obteve ganho de capital (art. 2º, III)')

    if (input.stockOperations.gt(LIMITS.STOCK_OPERATIONS) || input.stockProfitTaxable)
        reasons.push('Operações em bolsa > R$40.000 ou com ganhos tributáveis (art. 2º, IV)')

    if (input.ruralGrossRevenue.gt(LIMITS.RURAL_REVENUE))
        reasons.push('Receita bruta rural > R$169.440,00 (art. 2º, V)')

    if (input.totalAssets.gt(LIMITS.TOTAL_ASSETS))
        reasons.push('Patrimônio > R$800.000,00 em 31/12 (art. 2º, VI)')

    if (input.becameResident)
        reasons.push('Passou à condição de residente no Brasil (art. 2º, VII)')

    if (input.hasOffshoreEntities)
        reasons.push('Controlada no exterior — Lei 14.754/2023 (art. 2º, VIII)')

    if (input.hasTrust)
        reasons.push('Titularidade de trust no exterior (art. 2º, IX)')

    if (input.updatedPropertyValue)
        reasons.push('Atualização de valor de imóvel — Lei 14.973/2024 (art. 2º, X)')

    if (input.foreignFinancialIncome)
        reasons.push('Rendimentos de aplicações financeiras no exterior (art. 2º, XI)')

    return { isObligated: reasons.length > 0, reasons }
}

export function createEmptyObligatorinessInput(): ObligatorinessInput {
    return {
        taxableIncome: ZERO,
        exemptIncome: ZERO,
        totalAssets: ZERO,
        ruralGrossRevenue: ZERO,
        capitalGains: false,
        stockOperations: ZERO,
        stockProfitTaxable: false,
        becameResident: false,
        hasOffshoreEntities: false,
        hasTrust: false,
        updatedPropertyValue: false,
        foreignFinancialIncome: false,
    }
}
