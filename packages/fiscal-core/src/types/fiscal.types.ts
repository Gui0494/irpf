// ═══════════════════════════════════════════════════════════════
// Fiscal Types — Enums and shared type definitions
// ═══════════════════════════════════════════════════════════════

export const MONTHS = [
    'jan', 'feb', 'mar', 'apr', 'may', 'jun',
    'jul', 'aug', 'sep', 'oct', 'nov', 'dec',
] as const
export type Month = (typeof MONTHS)[number]

export type MonthlyValues = Partial<Record<Month, import('decimal.js').Decimal>>

export enum BrazilianState {
    AC = 'AC', AL = 'AL', AP = 'AP', AM = 'AM', BA = 'BA',
    CE = 'CE', DF = 'DF', ES = 'ES', GO = 'GO', MA = 'MA',
    MT = 'MT', MS = 'MS', MG = 'MG', PA = 'PA', PB = 'PB',
    PR = 'PR', PE = 'PE', PI = 'PI', RJ = 'RJ', RN = 'RN',
    RS = 'RS', RO = 'RO', RR = 'RR', SC = 'SC', SP = 'SP',
    SE = 'SE', TO = 'TO',
}

export enum DependentRelationship {
    CHILD = 'CHILD',
    STEPCHILD = 'STEPCHILD',
    SPOUSE = 'SPOUSE',
    PARENT = 'PARENT',
    GRANDPARENT = 'GRANDPARENT',
    SIBLING = 'SIBLING',
    GRANDCHILD = 'GRANDCHILD',
    WARD = 'WARD',
    OTHER = 'OTHER',
}

export enum DeclarationModelType {
    COMPLETE = 'complete',
    SIMPLIFIED = 'simplified',
}

export type CalculationStep = {
    step: number
    name: string
    input: string
    output: string
    formula: string
    timestamp: number
}

export type RiskSeverity = 'info' | 'warning' | 'danger'

export type RiskFlag = {
    id: string
    score: number
    severity: RiskSeverity
    description: string
    action: string
}

export type FinalResult = {
    balance: import('decimal.js').Decimal
    type: 'TAX_DUE' | 'REFUND' | 'EXEMPT'
    amount: import('decimal.js').Decimal
    note?: string
}

export type InstallmentResult = {
    installments: number
    quotaValue: import('decimal.js').Decimal
    note: string
}

export type DeductionBreakdown = {
    inss: import('decimal.js').Decimal
    dependents: import('decimal.js').Decimal
    health: import('decimal.js').Decimal
    education: import('decimal.js').Decimal
    pgbl: import('decimal.js').Decimal
    alimony: import('decimal.js').Decimal
}
