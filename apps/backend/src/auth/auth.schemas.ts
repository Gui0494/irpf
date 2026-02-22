import { z } from 'zod'
import { validateCPF } from 'fiscal-core'

// Helper for formatting CPF if needed
const cpfSchema = z.string()
    .min(11)
    .max(14)
    .refine(val => validateCPF(val), { message: 'Invalid CPF' })

export const registerSchema = z.object({
    email: z.string().email(),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    cpf: cpfSchema,
    name: z.string().min(2, 'Name must be at least 2 characters')
})

export const loginSchema = z.object({
    email: z.string().email(),
    password: z.string()
})

export const refreshTokenSchema = z.object({
    refreshToken: z.string() // Usually comes from cookie, but can be passed in body for some clients
})

export const googleAuthSchema = z.object({
    credential: z.string().min(1, 'Google credential is required'),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type GoogleAuthInput = z.infer<typeof googleAuthSchema>
