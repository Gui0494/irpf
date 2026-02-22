import fp from 'fastify-plugin'

export const healthCheckPlugin = fp(async (fastify) => {
    fastify.get('/health', async () => {
        return { status: 'ok', timestamp: new Date().toISOString() }
    })
})
