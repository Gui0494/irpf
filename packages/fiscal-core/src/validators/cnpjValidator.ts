// ═══════════════════════════════════════════════════════════════
// CNPJ Validator — Brazilian company tax ID
// Algorithm: two check digits using weight arrays
// ═══════════════════════════════════════════════════════════════

export function validateCNPJ(cnpj: string): boolean {
    const cleaned = cnpj.replace(/\D/g, '')
    if (cleaned.length !== 14) return false
    if (/^(\d)\1{13}$/.test(cleaned)) return false

    const digits = cleaned.split('').map(Number)
    const weights1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
    const weights2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]

    // First check digit
    let sum = 0
    for (let i = 0; i < 12; i++) {
        sum += digits[i] * weights1[i]
    }
    let remainder = sum % 11
    const firstDigit = remainder < 2 ? 0 : 11 - remainder
    if (firstDigit !== digits[12]) return false

    // Second check digit
    sum = 0
    for (let i = 0; i < 13; i++) {
        sum += digits[i] * weights2[i]
    }
    remainder = sum % 11
    const secondDigit = remainder < 2 ? 0 : 11 - remainder
    if (secondDigit !== digits[13]) return false

    return true
}

export function formatCNPJ(cnpj: string): string {
    const cleaned = cnpj.replace(/\D/g, '')
    return cleaned.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5')
}
