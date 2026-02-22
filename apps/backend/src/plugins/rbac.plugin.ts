import fp from 'fastify-plugin'
import { FastifyRequest, FastifyReply } from 'fastify'

export const rbacPlugin = fp(async (fastify) => {
    fastify.decorate(
        'requireRole',
        (requiredRoles: string[]) => {
            return async (request: FastifyRequest, reply: FastifyReply) => {
                // Ensure user is authenticated first
                if (!request.user) {
                    return reply.status(401).send({ error: 'Unauthorized', message: 'Not authenticated' })
                }

                const userRole = request.user.role

                // Check if user's role is in the allowed listed roles
                if (!requiredRoles.includes(userRole)) {
                    return reply.status(403).send({
                        error: 'Forbidden',
                        message: `Requires one of roles: ${requiredRoles.join(', ')}`
                    })
                }
            }
        }
    )
})

declare module 'fastify' {
    interface FastifyInstance {
        requireRole: (roles: string[]) => (request: FastifyRequest, reply: FastifyReply) => Promise<void>
    }
}
