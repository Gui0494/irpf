// ═══════════════════════════════════════════════════════════════
// Validator Tests — CPF, CNPJ, Obligatoriness
// ═══════════════════════════════════════════════════════════════
import { describe, it, expect } from 'vitest'
import { Decimal } from 'decimal.js'
import { validateCPF, formatCPF, maskCPF } from '../src/validators/cpfValidator'
import { validateCNPJ, formatCNPJ } from '../src/validators/cnpjValidator'
import {
    checkObligatoriness,
    createEmptyObligatorinessInput,
} from '../src/validators/obligatorinessValidator'
import { ZERO } from '../src/constants/taxConstants'

describe('CPF Validator', () => {
    it('valid CPFs', () => {
        expect(validateCPF('529.982.247-25')).toBe(true)
        expect(validateCPF('52998224725')).toBe(true)
    })

    it('invalid CPFs', () => {
        expect(validateCPF('111.111.111-11')).toBe(false) // all same
        expect(validateCPF('123.456.789-00')).toBe(false) // wrong check digits
        expect(validateCPF('123')).toBe(false) // too short
        expect(validateCPF('')).toBe(false)
    })

    it('formats CPF', () => {
        expect(formatCPF('52998224725')).toBe('529.982.247-25')
    })

    it('masks CPF', () => {
        expect(maskCPF('52998224725')).toBe('***982.247-**')
    })
})

describe('CNPJ Validator', () => {
    it('valid CNPJs', () => {
        expect(validateCNPJ('11.222.333/0001-81')).toBe(true)
        expect(validateCNPJ('11222333000181')).toBe(true)
    })

    it('invalid CNPJs', () => {
        expect(validateCNPJ('11.111.111/1111-11')).toBe(false)
        expect(validateCNPJ('12.345.678/0001-00')).toBe(false)
        expect(validateCNPJ('123')).toBe(false)
    })

    it('formats CNPJ', () => {
        expect(formatCNPJ('11222333000181')).toBe('11.222.333/0001-81')
    })
})

describe('Obligatoriness Validator — 11 Criteria', () => {
    it('renda tributável > R$33.888 → obrigatório', () => {
        const input = createEmptyObligatorinessInput()
        input.taxableIncome = new Decimal('84000')
        const result = checkObligatoriness(input)
        expect(result.isObligated).toBe(true)
        expect(result.reasons).toHaveLength(1)
        expect(result.reasons[0]).toContain('art. 2º, I')
    })

    it('renda isenta > R$200.000 → obrigatório', () => {
        const input = createEmptyObligatorinessInput()
        input.exemptIncome = new Decimal('250000')
        const result = checkObligatoriness(input)
        expect(result.isObligated).toBe(true)
        expect(result.reasons[0]).toContain('art. 2º, II')
    })

    it('ganho de capital → obrigatório', () => {
        const input = createEmptyObligatorinessInput()
        input.capitalGains = true
        const result = checkObligatoriness(input)
        expect(result.isObligated).toBe(true)
        expect(result.reasons[0]).toContain('art. 2º, III')
    })

    it('operações em bolsa > R$40.000 → obrigatório', () => {
        const input = createEmptyObligatorinessInput()
        input.stockOperations = new Decimal('50000')
        const result = checkObligatoriness(input)
        expect(result.isObligated).toBe(true)
        expect(result.reasons[0]).toContain('art. 2º, IV')
    })

    it('receita rural > R$169.440 → obrigatório', () => {
        const input = createEmptyObligatorinessInput()
        input.ruralGrossRevenue = new Decimal('200000')
        const result = checkObligatoriness(input)
        expect(result.isObligated).toBe(true)
        expect(result.reasons[0]).toContain('art. 2º, V')
    })

    it('patrimônio > R$800.000 → obrigatório', () => {
        const input = createEmptyObligatorinessInput()
        input.totalAssets = new Decimal('900000')
        const result = checkObligatoriness(input)
        expect(result.isObligated).toBe(true)
        expect(result.reasons[0]).toContain('art. 2º, VI')
    })

    it('passou a residente → obrigatório', () => {
        const input = createEmptyObligatorinessInput()
        input.becameResident = true
        const result = checkObligatoriness(input)
        expect(result.isObligated).toBe(true)
        expect(result.reasons[0]).toContain('art. 2º, VII')
    })

    it('controlada no exterior → obrigatório', () => {
        const input = createEmptyObligatorinessInput()
        input.hasOffshoreEntities = true
        const result = checkObligatoriness(input)
        expect(result.isObligated).toBe(true)
        expect(result.reasons[0]).toContain('art. 2º, VIII')
    })

    it('trust no exterior → obrigatório', () => {
        const input = createEmptyObligatorinessInput()
        input.hasTrust = true
        const result = checkObligatoriness(input)
        expect(result.isObligated).toBe(true)
        expect(result.reasons[0]).toContain('art. 2º, IX')
    })

    it('atualização de imóvel → obrigatório', () => {
        const input = createEmptyObligatorinessInput()
        input.updatedPropertyValue = true
        const result = checkObligatoriness(input)
        expect(result.isObligated).toBe(true)
        expect(result.reasons[0]).toContain('art. 2º, X')
    })

    it('rendimentos financeiros no exterior → obrigatório', () => {
        const input = createEmptyObligatorinessInput()
        input.foreignFinancialIncome = true
        const result = checkObligatoriness(input)
        expect(result.isObligated).toBe(true)
        expect(result.reasons[0]).toContain('art. 2º, XI')
    })

    it('nenhum critério → não obrigatório', () => {
        const result = checkObligatoriness(createEmptyObligatorinessInput())
        expect(result.isObligated).toBe(false)
        expect(result.reasons).toHaveLength(0)
    })

    it('múltiplos critérios retornam todos os motivos', () => {
        const input = createEmptyObligatorinessInput()
        input.taxableIncome = new Decimal('50000')
        input.totalAssets = new Decimal('1000000')
        input.capitalGains = true
        const result = checkObligatoriness(input)
        expect(result.isObligated).toBe(true)
        expect(result.reasons).toHaveLength(3)
    })
})
