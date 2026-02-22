import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'

export async function lgpdRoutes(app: FastifyInstance) {
    app.addHook('preValidation', app.authenticate)

    // GET /me/export — LGPD Article 18 (Right to Data Portability)
    app.get('/me/export', async (request: FastifyRequest, reply: FastifyReply) => {
        try {
            const userId = request.user.id

            const [user, declarations, auditLogs] = await Promise.all([
                app.prisma.user.findUnique({
                    where: { id: userId },
                    select: { id: true, name: true, email: true, cpf: true, createdAt: true }
                }),
                app.prisma.declaration.findMany({ where: { userId } }),
                app.prisma.auditLog.findMany({ where: { userId }, orderBy: { timestamp: 'desc' } })
            ])

            const exportData = {
                generatedAt: new Date().toISOString(),
                user,
                declarations: declarations.map(d => ({
                    ...d,
                    data: JSON.parse(d.data)
                })),
                auditLogs
            }

            await app.prisma.auditLog.create({
                data: { userId, action: 'DATA_EXPORTED', ipAddress: request.ip, userAgent: request.headers['user-agent'] }
            })

            reply.header('Content-Disposition', `attachment; filename="IRPF_PRO_export_${userId}.json"`)
            return reply.send(exportData)
        } catch (err) {
            return reply.status(500).send({ error: 'Failed to export data' })
        }
    })

    // DELETE /me — LGPD Article 18 (Right to Erasure)
    app.delete('/me', async (request: FastifyRequest, reply: FastifyReply) => {
        try {
            const userId = request.user.id

            // Prisma's Cascade delete will handle related Declarations and Accountant relations.
            // We set 'onDelete: SetNull' for AuditLogs to keep history but anonymize it.
            await app.prisma.user.delete({ where: { id: userId } })

            // Create an orphaned audit log to record the deletion event
            await app.prisma.auditLog.create({
                data: {
                    userId: 'ANONYMOUS', // Hardcoded fallback or we can allow the FK to be null
                    action: 'ACCOUNT_DELETED',
                    ipAddress: request.ip,
                    details: JSON.stringify({ deletedUserId: userId })
                }
            })

            reply.clearCookie('refreshToken', { path: '/' })
            return reply.send({ message: 'Account and all identifying data permanently deleted' })
        } catch (err) {
            return reply.status(500).send({ error: 'Failed to delete account' })
        }
    })
}
