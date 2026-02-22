import fastify, { FastifyInstance } from 'fastify'
import cors from '@fastify/cors'
import helmet from '@fastify/helmet'
import rateLimit from '@fastify/rate-limit'
import fastifyCookie from '@fastify/cookie'

// Plugins
import { prismaPlugin } from './plugins/prisma.plugin.js'
import { jwtPlugin } from './plugins/jwt.plugin.js'
import { rbacPlugin } from './plugins/rbac.plugin.js'
import { healthCheckPlugin } from './plugins/healthCheck.plugin.js'

// Routes
import { authRoutes } from './auth/auth.routes.js'
import { declarationRoutes } from './declarations/declaration.routes.js'
import { userRoutes } from './users/user.routes.js'
import { accountantRoutes } from './users/accountant.routes.js'
import { lgpdRoutes } from './users/lgpd.routes.js'

export async function buildApp(): Promise<FastifyInstance> {
    const app = fastify({
        logger: process.env.NODE_ENV === 'development'
    })

    // Security plugins
    await app.register(helmet, { global: true })
    await app.register(cors, {
        origin: process.env.FRONTEND_URL || 'http://localhost:3000',
        credentials: true
    })

    // Rate limiting (OWASP ASVS requirement)
    await app.register(rateLimit, {
        max: 100,
        timeWindow: '1 minute'
    })

    // Parse cookies
    await app.register(fastifyCookie)

    // Custom plugins
    await app.register(prismaPlugin)
    await app.register(jwtPlugin)
    await app.register(rbacPlugin)
    await app.register(healthCheckPlugin)

    // Register Routes
    await app.register(authRoutes)
    await app.register(declarationRoutes)
    await app.register(userRoutes)
    await app.register(accountantRoutes)
    await app.register(lgpdRoutes)

    return app
}

// Support executing directly for dev mode
if (import.meta.url === `file://${process.argv[1]}`) {
    const app = await buildApp()
    const port = parseInt(process.env.PORT || '4000', 10)

    try {
        await app.listen({ port, host: '0.000.0.0' })
        console.log(`Server listening at http://localhost:${port}`)
    } catch (err) {
        app.log.error(err)
        process.exit(1)
    }
}
