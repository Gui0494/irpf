// ═══════════════════════════════════════════════════════════════
// CPF Validator — Brazilian individual tax ID
// Algorithm: two check digits, mod-11
// ═══════════════════════════════════════════════════════════════

export function validateCPF(cpf: string): boolean {
    const cleaned = cpf.replace(/\D/g, '')
    if (cleaned.length !== 11) return false
    if (/^(\d)\1{10}$/.test(cleaned)) return false // all same digits

    const digits = cleaned.split('').map(Number)

    // First check digit
    let sum = 0
    for (let i = 0; i < 9; i++) {
        sum += digits[i] * (10 - i)
    }
    let remainder = (sum * 10) % 11
    if (remainder === 10) remainder = 0
    if (remainder !== digits[9]) return false

    // Second check digit
    sum = 0
    for (let i = 0; i < 10; i++) {
        sum += digits[i] * (11 - i)
    }
    remainder = (sum * 10) % 11
    if (remainder === 10) remainder = 0
    if (remainder !== digits[10]) return false

    return true
}

export function formatCPF(cpf: string): string {
    const cleaned = cpf.replace(/\D/g, '')
    return cleaned.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')
}

export function maskCPF(cpf: string): string {
    const cleaned = cpf.replace(/\D/g, '')
    return `***${cleaned.substring(3, 6)}.${cleaned.substring(6, 9)}-**`
}
