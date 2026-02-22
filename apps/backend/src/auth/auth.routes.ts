import { FastifyInstance } from 'fastify'
import { authController } from './auth.controller.js'

export async function authRoutes(app: FastifyInstance) {
    // We register routes directly or use a prefix. Fastify makes prefixing easy.
    app.register(authController)
}
