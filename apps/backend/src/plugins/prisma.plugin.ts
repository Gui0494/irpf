import fp from 'fastify-plugin'
import { PrismaClient } from '@prisma/client'

// Use a singleton instance for Prisma
const prisma = new PrismaClient()

export const prismaPlugin = fp(async (fastify) => {
    fastify.decorate('prisma', prisma)

    fastify.addHook('onClose', async (app) => {
        await app.prisma.$disconnect()
    })
})

declare module 'fastify' {
    interface FastifyInstance {
        prisma: PrismaClient
    }
}
