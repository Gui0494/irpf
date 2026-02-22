import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'

export async function userRoutes(app: FastifyInstance) {

    // Require authentication and ADMIN role for all routes in this plugin
    app.addHook('preValidation', app.authenticate)
    app.addHook('preValidation', app.requireRole(['ADMIN']))

    // GET /admin/users (List users with pagination)
    app.get('/admin/users', async (request: FastifyRequest, reply: FastifyReply) => {
        try {
            // In a real app we'd want z.object schema for query, simplified here
            const query = request.query as { page?: string, limit?: string }
            const page = parseInt(query.page || '1', 10)
            const limit = parseInt(query.limit || '10', 10)
            const skip = (page - 1) * limit

            const [users, total] = await app.prisma.$transaction([
                app.prisma.user.findMany({
                    skip,
                    take: limit,
                    select: { id: true, name: true, email: true, role: true, cpf: true, createdAt: true }
                }),
                app.prisma.user.count()
            ])

            return reply.send({ data: users, meta: { total, page, limit } })
        } catch (err) {
            return reply.status(500).send({ error: 'Failed to fetch users' })
        }
    })

    // DELETE /admin/users/:id
    app.delete<{ Params: { id: string } }>('/admin/users/:id', async (request, reply) => {
        try {
            await app.prisma.user.delete({
                where: { id: request.params.id }
            })
            return reply.send({ message: 'User deleted' })
        } catch (err) {
            return reply.status(500).send({ error: 'Failed to delete user' })
        }
    })
}
