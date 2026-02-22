// ═══════════════════════════════════════════════════════════════
// IRPF PRO GENERATOR V4 — Tax Constants
// Ano-calendário 2024 (Declaração entregue em 2025)
// Valores OFICIAIS da RFB — IN RFB 2.255/2025
// ═══════════════════════════════════════════════════════════════
import { Decimal } from 'decimal.js'

// Configure Decimal.js for fiscal precision
Decimal.set({ precision: 20, rounding: Decimal.ROUND_HALF_UP })

const ZERO = new Decimal('0')

export type TaxBracket = {
    max: Decimal
    rate: Decimal
    deduction: Decimal
}

export type INSSBracket = {
    max: Decimal
    rate: Decimal
}

export type CapitalGainsBracket = {
    max: Decimal
    rate: Decimal
}

export type TaxRules = typeof TAX_RULES_2024

// ════════════════════════════════════════════════════════════
// ANO 2024 — VALORES OFICIAIS RFB
// ════════════════════════════════════════════════════════════
export const TAX_RULES_2024 = {
    YEAR: 2024,

    // ── Tabela Progressiva ANUAL ─────────────────────────────
    PROGRESSIVE_TABLE: [
        { max: new Decimal('26963.20'), rate: ZERO, deduction: ZERO },
        { max: new Decimal('33919.80'), rate: new Decimal('0.075'), deduction: new Decimal('2022.24') },
        { max: new Decimal('45012.60'), rate: new Decimal('0.15'), deduction: new Decimal('4566.23') },
        { max: new Decimal('55976.16'), rate: new Decimal('0.225'), deduction: new Decimal('7942.17') },
        { max: new Decimal('Infinity'), rate: new Decimal('0.275'), deduction: new Decimal('10740.98') },
    ] as TaxBracket[],

    // ── Tabela Progressiva MENSAL (Carnê-Leão) ──────────────
    MONTHLY_TABLE: [
        { max: new Decimal('2259.20'), rate: ZERO, deduction: ZERO },
        { max: new Decimal('2826.65'), rate: new Decimal('0.075'), deduction: new Decimal('169.44') },
        { max: new Decimal('3751.05'), rate: new Decimal('0.15'), deduction: new Decimal('381.44') },
        { max: new Decimal('4664.68'), rate: new Decimal('0.225'), deduction: new Decimal('662.77') },
        { max: new Decimal('Infinity'), rate: new Decimal('0.275'), deduction: new Decimal('896.00') },
    ] as TaxBracket[],

    // ── Deduções ─────────────────────────────────────────────
    DEPENDENT_DEDUCTION: new Decimal('2275.08'),   // por dependente/ano
    DEPENDENT_DEDUCTION_MONTHLY: new Decimal('189.59'),    // por dependente/mês
    EDUCATION_LIMIT: new Decimal('3561.50'),   // por pessoa/ano
    SIMPLIFIED_DISCOUNT_MAX: new Decimal('17640.00'),  // teto desconto simplificado
    SIMPLIFIED_DISCOUNT_RATE: new Decimal('0.20'),      // 20%
    PGBL_LIMIT_RATE: new Decimal('0.12'),      // 12% renda bruta

    // ── Aposentadoria (≥65 anos) ─────────────────────────────
    RETIREMENT_EXEMPT_MONTHLY: new Decimal('1903.98'),

    // ── INSS 2024 ────────────────────────────────────────────
    INSS: {
        TETO_MENSAL: new Decimal('908.85'),
        TETO_ANUAL: new Decimal('10906.20'),
        TABLE: [
            { max: new Decimal('1412.00'), rate: new Decimal('0.075') },
            { max: new Decimal('2666.68'), rate: new Decimal('0.09') },
            { max: new Decimal('4000.03'), rate: new Decimal('0.12') },
            { max: new Decimal('7786.02'), rate: new Decimal('0.14') },
        ] as INSSBracket[],
    },

    // ── Renda Variável ───────────────────────────────────────
    VARIABLE_INCOME_RATES: {
        swingTrade: new Decimal('0.15'),
        dayTrade: new Decimal('0.20'),
        fii: new Decimal('0.20'),
        bdr: new Decimal('0.15'),
        etf: new Decimal('0.15'),
    },

    // ── Ganho de Capital (Lei 13.259/2016) ───────────────────
    CAPITAL_GAINS: {
        SINGLE_HOME_EXEMPTION_LIMIT: new Decimal('440000.00'),
        TABLE: [
            { max: new Decimal('5000000'), rate: new Decimal('0.15') },
            { max: new Decimal('10000000'), rate: new Decimal('0.175') },
            { max: new Decimal('30000000'), rate: new Decimal('0.20') },
            { max: new Decimal('Infinity'), rate: new Decimal('0.225') },
        ] as CapitalGainsBracket[],
    },

    // ── Câmbio 31/12/2024 (BACEN PTAX) ──────────────────────
    FOREIGN_EXCHANGE_RATE: new Decimal('6.1923'),

    // ── Doações (limites sobre imposto devido) ───────────────
    DONATION_LIMITS: {
        CHILD_ELDERLY_FUND: new Decimal('0.03'),  // até 3%
        PRONON_PRONAS: new Decimal('0.01'),  // até 1%
        CULTURE_SPORT: new Decimal('0.06'),  // até 6%
    },

    // ── Quota mínima ─────────────────────────────────────────
    MINIMUM_TAX_THRESHOLD: new Decimal('10.00'),

    // ── Parcelamento ─────────────────────────────────────────
    INSTALLMENT: {
        MAX_INSTALLMENTS: 8,
        MIN_QUOTA: new Decimal('50.00'),
        FIRST_DUE_DATE: '2025-05-30',
        SELIC_BASED_INTEREST: true,
    },

    // ── Multa por atraso ─────────────────────────────────────
    LATE_PENALTY: {
        MIN_PENALTY: new Decimal('165.74'),
        MAX_RATE: new Decimal('0.20'),
        MONTHLY_RATE: new Decimal('0.01'),
        DEADLINE: '2025-05-30',
    },

    // ── Obrigatoriedade (IN RFB 2.255/2025) ──────────────────
    OBLIGATORINESS: {
        TAXABLE_INCOME: new Decimal('33888.00'),
        EXEMPT_INCOME: new Decimal('200000.00'),
        TOTAL_ASSETS: new Decimal('800000.00'),
        RURAL_REVENUE: new Decimal('169440.00'),
        STOCK_OPERATIONS: new Decimal('40000.00'),
    },
} as const

export const TAX_RULES_BY_YEAR: Record<number, TaxRules> = {
    2024: TAX_RULES_2024,
}

export { ZERO }
