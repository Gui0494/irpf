// ═══════════════════════════════════════════════════════════════
// Risk Engine — 12 rules for "malha fina" risk detection
// ═══════════════════════════════════════════════════════════════
import { Decimal } from 'decimal.js'
import { ZERO } from '../constants/taxConstants.js'
import type { DeclarationState } from '../types/declarationState.js'
import type { RiskFlag, RiskSeverity } from '../types/fiscal.types.js'

type RiskContext = {
    grossIncome: Decimal
    totalAssets: Decimal
    medicalTotal: Decimal
    withheldTax: Decimal
    assetGrowthYoY: Decimal
}

type RiskRule = {
    id: string
    check: (s: DeclarationState, ctx: RiskContext) => boolean
    score: number
    severity: RiskSeverity
    description: string
    action: string
}

const RISK_RULES: RiskRule[] = [
    {
        id: 'HIGH_MEDICAL_RATIO',
        check: (_s, c) => c.medicalTotal.div(c.grossIncome.plus(1)).gt(new Decimal('0.30')),
        score: 30, severity: 'danger',
        description: 'Despesas médicas > 30% da renda. Alto risco de malha fina.',
        action: 'Guarde todos os recibos com CPF/CNPJ do prestador e comprovante de pagamento.',
    },
    {
        id: 'ZERO_INCOME_HIGH_ASSETS',
        check: (_s, c) => c.grossIncome.lte(1) && c.totalAssets.gt(new Decimal('500000')),
        score: 40, severity: 'danger',
        description: 'Patrimônio > R$500k sem renda declarada.',
        action: 'Verifique rendimentos isentos, heranças ou renda de anos anteriores.',
    },
    {
        id: 'ASSET_GROWTH_EXCEEDS_INCOME',
        check: (_s, c) => c.assetGrowthYoY.gt(ZERO) && c.assetGrowthYoY.gt(c.grossIncome.times(new Decimal('1.5'))),
        score: 25, severity: 'warning',
        description: 'Crescimento patrimonial > 150% da renda declarada.',
        action: 'Verifique financiamentos, doações ou heranças que expliquem o aumento.',
    },
    {
        id: 'MANY_DEPENDENTS',
        check: (s) => s.dependents.length > 4,
        score: 15, severity: 'warning',
        description: 'Número elevado de dependentes.',
        action: 'Confirme documentação comprobatória de dependência para cada um.',
    },
    {
        id: 'MISSING_DEPENDENT_CPF',
        check: (s) => s.dependents.some(d => !d.cpf),
        score: 10, severity: 'warning',
        description: 'Dependente sem CPF informado.',
        action: 'Obtenha CPF para todos os dependentes na Receita Federal.',
    },
    {
        id: 'MEDICAL_WITHOUT_CPFCNPJ',
        check: (s) => s.deductions.medicalExpenses.some(e => !e.providerCPFOrCNPJ),
        score: 20, severity: 'danger',
        description: 'Despesa médica sem CPF/CNPJ do prestador.',
        action: 'Solicite nota fiscal ou recibo com CPF/CNPJ.',
    },
    {
        id: 'HIGH_PGBL_CONTRIBUTION',
        check: (s, c) => s.deductions.pgblContributions.div(c.grossIncome.plus(1)).gt(new Decimal('0.12')),
        score: 15, severity: 'warning',
        description: 'PGBL excede 12% da renda bruta.',
        action: 'O sistema trunca automaticamente. Confirme os extratos do plano.',
    },
    {
        id: 'VARIABLE_INCOME_DARF_DEFICIT',
        check: (s) => {
            const totalDue = [...s.variableIncome.swingTrade, ...s.variableIncome.dayTrade]
                .reduce((sum, m) => sum.plus(m.taxDue), ZERO)
            const totalPaid = [...s.variableIncome.swingTrade, ...s.variableIncome.dayTrade]
                .reduce((sum, m) => sum.plus(m.darfPaid), ZERO)
            return totalDue.gt(totalPaid)
        },
        score: 35, severity: 'danger',
        description: 'DARFs de renda variável insuficientes.',
        action: 'Regularize DARFs em atraso com juros/multa antes de entregar.',
    },
    {
        id: 'IRRF_EXCEEDS_GROSS_TAX',
        check: (_s, c) => c.withheldTax.gt(c.grossIncome.times(new Decimal('0.275'))),
        score: 25, severity: 'warning',
        description: 'IRRF retido excede 27,5% da renda bruta (alíquota máxima).',
        action: 'Confira os valores de IRRF nos informes de rendimentos das fontes pagadoras.',
    },
    {
        id: 'DUPLICATE_DEPENDENT',
        check: (s) => s.dependents.some(d => d.isAlreadyDeclaredElsewhere),
        score: 30, severity: 'danger',
        description: 'Dependente pode estar sendo declarado por outro contribuinte.',
        action: 'Apenas UM contribuinte pode declarar cada dependente. Confirme com a outra parte.',
    },
    {
        id: 'ALIMONY_WITHOUT_JUDICIAL_ORDER',
        check: (s) => s.deductions.alimonyPaid.gt(ZERO) && !s.deductions.hasAlimonyJudicialOrder,
        score: 35, severity: 'danger',
        description: 'Pensão alimentícia deduzida sem sentença judicial ou acordo homologado.',
        action: 'Apenas pensão com decisão judicial/acordo é dedutível. Sem decisão, não deduza.',
    },
    {
        id: 'LATE_SUBMISSION',
        check: (s) => {
            const deadline = new Date('2025-05-30')
            return new Date() > deadline && s.status !== 'FINALIZED'
        },
        score: 20, severity: 'danger',
        description: 'Prazo de entrega ultrapassado. Multa mínima de R$165,74.',
        action: 'Entregue o quanto antes. A multa é de 1% ao mês sobre o imposto devido (mín. R$165,74).',
    },
]

export function buildRiskContext(
    state: DeclarationState,
    grossIncome: Decimal,
    withheldTax: Decimal
): RiskContext {
    const totalAssets = state.assets.reduce(
        (sum, a) => sum.plus(a.currentValue), ZERO
    )
    const previousAssets = state.assets.reduce(
        (sum, a) => sum.plus(a.previousValue), ZERO
    )
    const medicalTotal = state.deductions.medicalExpenses.reduce(
        (sum, e) => sum.plus(e.amount), ZERO
    )

    return {
        grossIncome,
        totalAssets,
        medicalTotal,
        withheldTax,
        assetGrowthYoY: totalAssets.minus(previousAssets),
    }
}

export function analyzeRisk(
    state: DeclarationState,
    ctx: RiskContext
): { flags: RiskFlag[]; totalScore: number; maxScore: number } {
    const flags: RiskFlag[] = []

    for (const rule of RISK_RULES) {
        try {
            if (rule.check(state, ctx)) {
                flags.push({
                    id: rule.id,
                    score: rule.score,
                    severity: rule.severity,
                    description: rule.description,
                    action: rule.action,
                })
            }
        } catch {
            // Skip rules that fail due to missing data
        }
    }

    const totalScore = flags.reduce((sum, f) => sum + f.score, 0)
    const maxScore = RISK_RULES.reduce((sum, r) => sum + r.score, 0)

    return { flags, totalScore, maxScore }
}

export { RISK_RULES }
