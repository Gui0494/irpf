import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import {
    createDeclarationSchema,
    updateDeclarationSchema,
    finalizeDeclarationSchema,
    listQuerySchema
} from './declaration.schemas.js'

export async function declarationRoutes(app: FastifyInstance) {

    // Require authentication for all declaration routes
    app.addHook('preValidation', app.authenticate)

    // POST /declarations
    app.post('/declarations', async (request: FastifyRequest, reply: FastifyReply) => {
        try {
            const { taxYear } = createDeclarationSchema.parse(request.body)
            const userId = request.user.id

            // Check for existing declaration for that year
            const existing = await app.prisma.declaration.findUnique({
                where: { userId_taxYear: { userId, taxYear } }
            })
            if (existing) {
                return reply.status(409).send({ error: `Declaration for ${taxYear} already exists` })
            }

            const emptyData = JSON.stringify({
                taxYear, status: 'DRAFT',
                taxpayer: { cpf: '', name: request.user.email, birthDate: '', state: '', occupation: '', isOver65: false },
                dependents: [], incomePJ: [], incomePF: [],
                exemptIncome: {
                    savingsIncome: '0', lciLcaIncome: '0', criCraIncome: '0', dividendsIncome: '0', fgtsIncome: '0',
                    severanceIncome: '0', alimonyReceived: '0', retirementExempt: '0', inheritanceReceived: '0',
                    lifeInsurance: '0', scholarshipIncome: '0', otherExempt: []
                },
                deductions: {
                    medicalExpenses: [], educationExpenses: [], pgblContributions: '0', alimonyPaid: '0',
                    donations: { childFund: '0', elderlyFund: '0', pronon: '0', pronas: '0', culture: '0', sport: '0' }
                },
                variableIncome: { swingTrade: [], dayTrade: [], fiis: [], bdrs: [], etfs: [] },
                assets: [], debts: []
            })

            const declaration = await app.prisma.declaration.create({
                data: { userId, taxYear, data: emptyData, status: 'DRAFT' }
            })

            await app.prisma.auditLog.create({
                data: { userId, action: 'DECLARATION_CREATED', details: JSON.stringify({ declarationId: declaration.id, taxYear }) }
            })

            return reply.status(201).send({ declaration })
        } catch (err: any) {
            if (err.name === 'ZodError') return reply.status(400).send({ error: 'Validation Error', details: err.errors })
            return reply.status(500).send({ error: 'Failed to create declaration', msg: err?.message })
        }
    })

    // GET /declarations (List with pagination)
    app.get('/declarations', async (request: FastifyRequest, reply: FastifyReply) => {
        try {
            const userId = request.user.id
            const query = listQuerySchema.parse(request.query)
            const skip = (query.page - 1) * query.limit

            const [declarations, total] = await app.prisma.$transaction([
                app.prisma.declaration.findMany({
                    where: { userId },
                    skip,
                    take: query.limit,
                    orderBy: { taxYear: 'desc' }
                }),
                app.prisma.declaration.count({ where: { userId } })
            ])

            return reply.send({ data: declarations, meta: { total, page: query.page, limit: query.limit } })
        } catch (err) {
            return reply.status(500).send({ error: 'Failed to fetch declarations' })
        }
    })

    // GET /declarations/:id
    app.get<{ Params: { id: string } }>('/declarations/:id', async (request, reply) => {
        const userId = request.user.id
        const declaration = await app.prisma.declaration.findUnique({
            where: { id: request.params.id }
        })

        if (!declaration || declaration.userId !== userId) {
            return reply.status(404).send({ error: 'Not found or unauthorized' })
        }

        return reply.send({ declaration })
    })

    // PUT /declarations/:id (Optimistic Locking update)
    app.put<{ Params: { id: string } }>('/declarations/:id', async (request, reply) => {
        try {
            const userId = request.user.id
            const body = updateDeclarationSchema.parse({ ...request.body as any, id: request.params.id })

            const declaration = await app.prisma.declaration.findUnique({ where: { id: body.id } })
            if (!declaration || declaration.userId !== userId) {
                return reply.status(404).send({ error: 'Not found or unauthorized' })
            }

            if (declaration.status === 'FINALIZED') {
                return reply.status(403).send({ error: 'Cannot update finalized declaration' })
            }

            if (declaration.version !== body.version) {
                // V4: Explicit 409 Conflict for optimistic concurrency
                return reply.status(409).send({
                    error: 'Conflict',
                    message: 'The declaration was updated by another session. Please reload to see the latest version.',
                    currentVersion: declaration.version
                })
            }

            const updated = await app.prisma.declaration.update({
                where: { id: body.id },
                data: {
                    data: body.data,
                    version: { increment: 1 }
                }
            })

            return reply.send({ declaration: updated })
        } catch (err: any) {
            if (err.name === 'ZodError') return reply.status(400).send({ error: 'Validation Error' })
            return reply.status(500).send({ error: 'Update failed' })
        }
    })

    // POST /declarations/:id/finalize
    app.post<{ Params: { id: string } }>('/declarations/:id/finalize', async (request, reply) => {
        const userId = request.user.id
        const body = finalizeDeclarationSchema.parse({ id: request.params.id })

        const declaration = await app.prisma.declaration.findUnique({ where: { id: body.id } })
        if (!declaration || declaration.userId !== userId) return reply.status(404).send()

        const updated = await app.prisma.declaration.update({
            where: { id: body.id },
            data: { status: 'FINALIZED', version: { increment: 1 } }
        })

        return reply.send({ declaration: updated })
    })
}
