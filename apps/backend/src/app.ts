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

    // Security headers (OWASP best practices)
    await app.register(helmet, {
        global: true,
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                scriptSrc: ["'self'", "https://accounts.google.com", "https://apis.google.com"],
                frameSrc: ["https://accounts.google.com"],
                connectSrc: ["'self'", "https://accounts.google.com", "https://oauth2.googleapis.com"],
                imgSrc: ["'self'", "data:", "https://lh3.googleusercontent.com"],
                styleSrc: ["'self'", "'unsafe-inline'", "https://accounts.google.com"],
            }
        },
        // Additional security headers
        crossOriginEmbedderPolicy: false, // Required for Google Identity Services
        crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
    })

    // CORS with credentials
    await app.register(cors, {
        origin: process.env.FRONTEND_URL || 'http://localhost:3000',
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
        allowedHeaders: ['Content-Type', 'Authorization'],
    })

    // Global rate limiting (OWASP ASVS requirement)
    await app.register(rateLimit, {
        max: 100,
        timeWindow: '1 minute'
    })

    // Parse cookies (with signing for refresh tokens)
    await app.register(fastifyCookie)

    // Custom plugins
    await app.register(prismaPlugin)
    await app.register(jwtPlugin)
    await app.register(rbacPlugin)
    await app.register(healthCheckPlugin)

    // Stricter rate limit for auth endpoints
    app.addHook('onRoute', (routeOptions) => {
        if (routeOptions.url?.startsWith('/auth/login') || routeOptions.url?.startsWith('/auth/register')) {
            const originalHandler = routeOptions.handler
            routeOptions.config = {
                ...routeOptions.config,
                rateLimit: { max: 10, timeWindow: '1 minute' }
            }
        }
    })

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
        await app.listen({ port, host: '0.0.0.0' })
        console.log(`DeclaraAI Server listening at http://localhost:${port}`)
    } catch (err) {
        app.log.error(err)
        process.exit(1)
    }
}
