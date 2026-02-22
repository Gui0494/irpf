import bcrypt from 'bcrypt'
import { FastifyInstance } from 'fastify'
import { RegisterInput, LoginInput } from './auth.schemas.js'

const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS || '12', 10)
const MAX_LOGIN_ATTEMPTS = 5
const LOCKOUT_DURATION_MS = 15 * 60 * 1000 // 15 minutes

export class AuthService {
    constructor(private app: FastifyInstance) { }

    async hashPassword(password: string): Promise<string> {
        return bcrypt.hash(password, BCRYPT_ROUNDS)
    }

    async verifyPassword(password: string, hash: string): Promise<boolean> {
        return bcrypt.compare(password, hash)
    }

    async registerUser(data: RegisterInput) {
        const existingEmail = await this.app.prisma.user.findUnique({ where: { email: data.email } })
        if (existingEmail) throw new Error('Email already registered')

        // CPF is usually sent sanitized or masked. We store it sanitized.
        const sanitizedCpf = data.cpf.replace(/\D/g, '')
        const existingCpf = await this.app.prisma.user.findUnique({ where: { cpf: sanitizedCpf } })
        if (existingCpf) throw new Error('CPF already registered')

        const passwordHash = await this.hashPassword(data.password)

        const user = await this.app.prisma.user.create({
            data: {
                email: data.email,
                passwordHash,
                cpf: sanitizedCpf,
                name: data.name
            }
        })

        // Log audit
        await this.app.prisma.auditLog.create({
            data: {
                userId: user.id,
                action: 'LOGIN_SUCCESS', // For auth flow, auto login after register
                details: JSON.stringify({ message: 'User registered' })
            }
        })

        return user
    }

    async loginUser(data: LoginInput, ipAddress?: string, userAgent?: string) {
        const user = await this.app.prisma.user.findUnique({ where: { email: data.email } })

        if (!user) {
            throw new Error('Invalid credentials')
        }

        // Check lockout
        if (user.lockedUntil && user.lockedUntil > new Date()) {
            await this.app.prisma.auditLog.create({
                data: { userId: user.id, action: 'LOGIN_FAILED', ipAddress, userAgent, details: JSON.stringify({ reason: 'Account locked' }) }
            })
            throw new Error(`Account locked. Try again after ${user.lockedUntil.toISOString()}`)
        }

        const isValid = await this.verifyPassword(data.password, user.passwordHash)

        if (!isValid) {
            const attempts = user.failedLoginAttempts + 1
            const updateData: any = { failedLoginAttempts: attempts }

            if (attempts >= MAX_LOGIN_ATTEMPTS) {
                updateData.lockedUntil = new Date(Date.now() + LOCKOUT_DURATION_MS)
            }

            await this.app.prisma.user.update({
                where: { id: user.id },
                data: updateData
            })

            await this.app.prisma.auditLog.create({
                data: { userId: user.id, action: updateData.lockedUntil ? 'ACCOUNT_LOCKED' : 'LOGIN_FAILED', ipAddress, userAgent }
            })

            throw new Error(updateData.lockedUntil ? 'Account locked due to too many failed attempts' : 'Invalid credentials')
        }

        // Reset attempts on success
        await this.app.prisma.user.update({
            where: { id: user.id },
            data: { failedLoginAttempts: 0, lockedUntil: null }
        })

        await this.app.prisma.auditLog.create({
            data: { userId: user.id, action: 'LOGIN_SUCCESS', ipAddress, userAgent }
        })

        return user
    }

    async generateTokens(user: { id: string, email: string, role: string }) {
        const payload = { id: user.id, email: user.email, role: user.role }

        // Using string config from env. 
        // In production, fastify-jwt handles expiresIn via string like '15m'.
        const accessToken = this.app.jwt.sign(payload, { expiresIn: process.env.JWT_ACCESS_EXPIRY || '15m' })
        const refreshToken = this.app.jwt.sign(payload, { expiresIn: process.env.JWT_REFRESH_EXPIRY || '7d' })

        // Hash refresh token for DB
        const refreshTokenHash = await this.hashPassword(refreshToken)
        await this.app.prisma.user.update({
            where: { id: user.id },
            data: { refreshTokenHash }
        })

        return { accessToken, refreshToken }
    }

    async clearRefreshToken(userId: string) {
        await this.app.prisma.user.update({
            where: { id: userId },
            data: { refreshTokenHash: null }
        })
    }

    async verifyAndRefresh(oldRefreshToken: string, ipAddress?: string, userAgent?: string) {
        try {
            const decoded = this.app.jwt.verify<{ id: string, email: string, role: string }>(oldRefreshToken)

            const user = await this.app.prisma.user.findUnique({ where: { id: decoded.id } })
            if (!user || !user.refreshTokenHash) throw new Error('Invalid refresh token')

            const isValid = await this.verifyPassword(oldRefreshToken, user.refreshTokenHash)
            if (!isValid) throw new Error('Invalid refresh token signature')

            return this.generateTokens({ id: user.id, email: user.email, role: user.role })
        } catch (err) {
            throw new Error('Invalid or expired refresh token')
        }
    }
}
