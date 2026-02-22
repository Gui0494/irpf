import { beforeAll, afterAll } from 'vitest'
import { execSync } from 'child_process'

// Set test environment variables
process.env.NODE_ENV = 'test'
process.env.DATABASE_URL = 'file:./test.db'
process.env.JWT_ACCESS_SECRET = 'test_access_secret'
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret'

beforeAll(() => {
    // Reset test database
    execSync('npx prisma db push --force-reset', { stdio: 'ignore' })
})
