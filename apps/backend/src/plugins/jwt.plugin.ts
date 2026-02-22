import fp from 'fastify-plugin'
import fastifyJwt from '@fastify/jwt'
import { FastifyRequest, FastifyReply } from 'fastify'

export const jwtPlugin = fp(async (fastify) => {
    await fastify.register(fastifyJwt, {
        secret: process.env.JWT_ACCESS_SECRET || 'fallback_secret_only_for_dev_never_prod',
        cookie: {
            cookieName: 'accessToken',
            signed: false
        }
    })

    fastify.decorate(
        'authenticate',
        async (request: FastifyRequest, reply: FastifyReply) => {
            try {
                await request.jwtVerify()
            } catch (err) {
                reply.status(401).send({ error: 'Unauthorized', message: 'Token is missing or invalid' })
            }
        }
    )
})

declare module 'fastify' {
    interface FastifyInstance {
        authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>
    }
}

declare module '@fastify/jwt' {
    interface FastifyJWT {
        payload: { id: string, email: string, role: string }
        user: { id: string, email: string, role: string }
    }
}
