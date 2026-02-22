// ═══════════════════════════════════════════════════════════════
// Declaration State — Central state for a tax declaration
// ═══════════════════════════════════════════════════════════════
import { Decimal } from 'decimal.js'
import type { MonthlyValues } from './fiscal.types.js'

export type Taxpayer = {
    cpf: string
    name: string
    birthDate: string
    state: string
    occupation: string
    isOver65: boolean
}

export type Dependent = {
    cpf: string
    name: string
    birthDate: string
    relationship: string
    hasOwnIncome: boolean
    ownIncomeAmount?: Decimal
    isAlreadyDeclaredElsewhere: boolean
}

export type IncomePJ = {
    cnpj: string
    companyName: string
    taxableIncome: Decimal
    withheldTax: Decimal
    thirteenthSalary: Decimal
    withheldTaxOnThirteenth: Decimal
    inssContribution: Decimal
}

export type IncomePF = {
    cpf: string
    payerName: string
    monthlyValues: MonthlyValues
    carnetLeaoPaid: MonthlyValues
}

export type ExemptIncomeData = {
    savingsIncome: Decimal
    lciLcaIncome: Decimal
    criCraIncome: Decimal
    dividendsIncome: Decimal
    fgtsIncome: Decimal
    severanceIncome: Decimal
    alimonyReceived: Decimal
    retirementExempt: Decimal
    inheritanceReceived: Decimal
    lifeInsurance: Decimal
    scholarshipIncome: Decimal
    otherExempt: Array<{ description: string; amount: Decimal; legalBasis?: string }>
}

export type MedicalExpense = {
    providerName: string
    providerCPFOrCNPJ: string
    amount: Decimal
    type: string
}

export type EducationExpense = {
    beneficiaryName: string
    beneficiaryCPF: string
    institution: string
    amount: Decimal
}

export type DonationData = {
    childFund: Decimal
    elderlyFund: Decimal
    pronon: Decimal
    pronas: Decimal
    culture: Decimal
    sport: Decimal
}

export type Deductions = {
    medicalExpenses: MedicalExpense[]
    educationExpenses: EducationExpense[]
    pgblContributions: Decimal
    alimonyPaid: Decimal
    hasAlimonyJudicialOrder: boolean
    donations: DonationData
}

export type VariableIncomeMonth = {
    month: string
    netResult: Decimal
    taxDue: Decimal
    darfPaid: Decimal
    losses: Decimal
}

export type VariableIncome = {
    swingTrade: VariableIncomeMonth[]
    dayTrade: VariableIncomeMonth[]
    fiis: VariableIncomeMonth[]
    bdrs: VariableIncomeMonth[]
    etfs: VariableIncomeMonth[]
}

export type Asset = {
    code: string
    description: string
    previousValue: Decimal
    currentValue: Decimal
    location: string
}

export type Debt = {
    code: string
    description: string
    creditor: string
    previousValue: Decimal
    currentValue: Decimal
}

export type ForeignIncome = {
    financialApplications: Decimal
}

export type DeclarationState = {
    taxYear: number
    status: 'DRAFT' | 'COMPLETE' | 'FINALIZED'
    taxpayer: Taxpayer
    dependents: Dependent[]
    incomePJ: IncomePJ[]
    incomePF: IncomePF[]
    exemptIncome: ExemptIncomeData
    deductions: Deductions
    variableIncome: VariableIncome
    assets: Asset[]
    debts: Debt[]
    foreignIncome?: ForeignIncome
}
