import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'

export async function accountantRoutes(app: FastifyInstance) {

    app.addHook('preValidation', app.authenticate)
    app.addHook('preValidation', app.requireRole(['ACCOUNTANT']))

    // POST /accountants/clients — Invite/Add a client
    app.post('/accountants/clients', async (request: FastifyRequest, reply: FastifyReply) => {
        try {
            const { clientEmail } = request.body as { clientEmail: string }

            const client = await app.prisma.user.findUnique({ where: { email: clientEmail } })
            if (!client) return reply.status(404).send({ error: 'Client not found' })

            if (client.role === 'ACCOUNTANT' || client.role === 'ADMIN') {
                return reply.status(400).send({ error: 'Can only add regular users as clients' })
            }

            const relation = await app.prisma.accountantClient.create({
                data: {
                    accountantId: request.user.id,
                    clientId: client.id,
                    status: 'PENDING'
                },
                include: { client: { select: { id: true, name: true, email: true } } }
            })

            return reply.status(201).send({ data: relation })
        } catch (err: any) {
            if (err.code === 'P2002') return reply.status(409).send({ error: 'Client already added' })
            return reply.status(500).send({ error: 'Failed to add client' })
        }
    })

    // GET /accountants/clients — List clients
    app.get('/accountants/clients', async (request: FastifyRequest, reply: FastifyReply) => {
        try {
            const clients = await app.prisma.accountantClient.findMany({
                where: { accountantId: request.user.id },
                include: { client: { select: { id: true, name: true, email: true, cpf: true } } }
            })

            return reply.send({ data: clients })
        } catch (err) {
            return reply.status(500).send({ error: 'Failed to fetch clients' })
        }
    })
}
