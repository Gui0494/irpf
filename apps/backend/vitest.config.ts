import { defineConfig } from 'vitest/config'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export default defineConfig({
    test: {
        globals: true,
        environment: 'node',
        // setupFiles: ['./tests/setup.ts'],
        fileParallelism: false
    },
    resolve: {
        alias: {
            'fiscal-core': path.resolve(__dirname, '../../packages/fiscal-core/src/index.ts')
        }
    }
})
