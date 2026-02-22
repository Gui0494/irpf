import { z } from 'zod'

export const createDeclarationSchema = z.object({
    taxYear: z.number().int().min(2010).max(2099)
})

export const updateDeclarationSchema = z.object({
    id: z.string().uuid(),
    data: z.string(), // The JSON string of DeclarationState
    version: z.number().int() // For optimistic locking
})

export const finalizeDeclarationSchema = z.object({
    id: z.string().uuid()
})

export const listQuerySchema = z.object({
    page: z.string().regex(/^\d+$/).transform(Number).optional().default('1'),
    limit: z.string().regex(/^\d+$/).transform(Number).optional().default('10')
})
