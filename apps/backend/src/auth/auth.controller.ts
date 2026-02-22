import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import { AuthService } from './auth.service.js'
import { registerSchema, loginSchema, googleAuthSchema } from './auth.schemas.js'

export async function authController(app: FastifyInstance) {
    const authService = new AuthService(app)

    // Security config for cookies
    const cookieOptions = {
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict' as const,
    }

    app.post('/auth/register', async (request: FastifyRequest, reply: FastifyReply) => {
        try {
            const data = registerSchema.parse(request.body)
            const user = await authService.registerUser(data)
            const { accessToken, refreshToken } = await authService.generateTokens(user)

            reply
                .setCookie('refreshToken', refreshToken, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 }) // 7 days
                .status(201)
                .send({ user: { id: user.id, name: user.name, email: user.email }, accessToken })
        } catch (err: any) {
            if (err.name === 'ZodError') {
                return reply.status(400).send({ error: 'Validation Error', details: err.errors })
            }
            return reply.status(400).send({ error: err.message })
        }
    })

    app.post('/auth/login', async (request: FastifyRequest, reply: FastifyReply) => {
        try {
            const data = loginSchema.parse(request.body)
            const user = await authService.loginUser(data, request.ip, request.headers['user-agent'])
            const { accessToken, refreshToken } = await authService.generateTokens(user)

            reply
                .setCookie('refreshToken', refreshToken, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 })
                .send({ user: { id: user.id, name: user.name, email: user.email, role: user.role }, accessToken })
        } catch (err: any) {
            return reply.status(401).send({ error: err.message })
        }
    })

    // Google OAuth endpoint
    app.post('/auth/google', async (request: FastifyRequest, reply: FastifyReply) => {
        try {
            const data = googleAuthSchema.parse(request.body)
            const user = await authService.googleLogin(
                data.credential,
                request.ip,
                request.headers['user-agent']
            )
            const { accessToken, refreshToken } = await authService.generateTokens(user)

            reply
                .setCookie('refreshToken', refreshToken, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 })
                .send({
                    user: {
                        id: user.id,
                        name: user.name,
                        email: user.email,
                        role: user.role,
                        avatarUrl: user.avatarUrl,
                        authProvider: user.authProvider,
                        needsCpf: user.cpf.startsWith('GOOGLE_'),
                    },
                    accessToken
                })
        } catch (err: any) {
            return reply.status(401).send({ error: err.message })
        }
    })

    app.post('/auth/refresh', async (request: FastifyRequest, reply: FastifyReply) => {
        try {
            const oldRefreshToken = request.cookies.refreshToken
            if (!oldRefreshToken) throw new Error('No refresh token provided')

            const { accessToken, refreshToken } = await authService.verifyAndRefresh(
                oldRefreshToken, request.ip, request.headers['user-agent']
            )

            reply
                .setCookie('refreshToken', refreshToken, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 })
                .send({ accessToken })
        } catch (err: any) {
            reply.clearCookie('refreshToken', cookieOptions)
            return reply.status(401).send({ error: err.message })
        }
    })

    app.post('/auth/logout', { preValidation: [app.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
        try {
            const userId = request.user.id
            await authService.clearRefreshToken(userId)

            reply
                .clearCookie('refreshToken', cookieOptions)
                .send({ message: 'Logged out successfully' })
        } catch (err: any) {
            return reply.status(500).send({ error: 'Failed to logout' })
        }
    })

    app.get('/auth/me', { preValidation: [app.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
        const user = await app.prisma.user.findUnique({
            where: { id: request.user.id },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                cpf: true,
                avatarUrl: true,
                authProvider: true,
            }
        })

        if (!user) return reply.status(404).send({ error: 'User not found' })

        return reply.send({
            user: {
                ...user,
                needsCpf: user.cpf.startsWith('GOOGLE_'),
            }
        })
    })

    // Example RBAC protected route for admins only
    app.get('/admin/stats', {
        preValidation: [app.authenticate, app.requireRole(['ADMIN'])]
    }, async (request: FastifyRequest, reply: FastifyReply) => {
        return reply.send({ stats: 'Admin statistics here' })
    })
}
