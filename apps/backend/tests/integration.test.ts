import { describe, it, expect } from 'vitest'

const BASE_URL = 'http://localhost:4000'

describe('Backend Integration Tests (Blackbox)', () => {
    let accessToken = ''
    let refreshTokenCookie = ''

    it('1. POST /auth/register - success', async () => {
        const uniqueEmail = `joao_${Date.now()}@test.com`
        const res = await fetch(`${BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: uniqueEmail,
                password: 'Password123!',
                // Random CPF to avoid unique constraints
                cpf: `${Math.floor(100 + Math.random() * 800)}.456.789-09`,
                name: 'João da Silva'
            })
        })
        expect(res.status).toBe(201)
        const body = await res.json()
        expect(body.user.email).toBe(uniqueEmail)
        expect(body.accessToken).toBeDefined()
        accessToken = body.accessToken
        refreshTokenCookie = res.headers.get('set-cookie') || ''
    })

    it('2. POST /auth/login - success', async () => {
        // Register a dedicated user for login tests
        const loginEmail = `login_${Date.now()}@test.com`
        await fetch(`${BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: loginEmail, password: 'Password123!', cpf: `${Math.floor(100 + Math.random() * 800)}.111.222-33`, name: 'Login Test' })
        })

        const res = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: loginEmail, password: 'Password123!' })
        })
        expect(res.status).toBe(200)
        const body = await res.json()
        expect(body.accessToken).toBeDefined()
    })

    it('3. GET /auth/me - success', async () => {
        const res = await fetch(`${BASE_URL}/auth/me`, {
            method: 'GET',
            headers: { Authorization: `Bearer ${accessToken}` }
        })
        expect(res.status).toBe(200)
        const body = await res.json()
        expect(body.user.name).toBe('João da Silva')
    })

    it('4. POST /auth/login - lockout after 5 attempts', async () => {
        const lockoutEmail = `lockout_${Date.now()}@test.com`
        await fetch(`${BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: lockoutEmail, password: 'Password123!', cpf: `${Math.floor(100 + Math.random() * 800)}.999.888-77`, name: 'Lockout Test' })
        })

        for (let i = 0; i < 5; i++) {
            const res = await fetch(`${BASE_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: lockoutEmail, password: 'wrong' })
            })
            expect(res.status).toBe(401)
        }

        // 6th attempt should be locked out even with CORRECT password
        const resLocked = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: lockoutEmail, password: 'Password123!' })
        })
        expect(resLocked.status).toBe(401)
        const body = await resLocked.json()
        expect(body.error).toContain('Account locked')
    })

    it('5. POST /declarations - create', async () => {
        const createEmail = `create_${Date.now()}@test.com`
        const regRes = await fetch(`${BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: createEmail, password: 'Password123!', cpf: `${Math.floor(100 + Math.random() * 800)}.333.444-55`, name: 'Maria' })
        })
        const mariaToken = (await regRes.json()).accessToken

        const res = await fetch(`${BASE_URL}/declarations`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${mariaToken}`
            },
            body: JSON.stringify({ taxYear: 2024 })
        })
        expect(res.status).toBe(201)
        const data = await res.json()
        expect(data.declaration.status).toBe('DRAFT')
    })

    it('6. RBAC rejection - non-admin accessing admin route', async () => {
        const rbacEmail = `rbac_${Date.now()}@test.com`
        const regRes = await fetch(`${BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: rbacEmail, password: 'Password123!', cpf: `${Math.floor(100 + Math.random() * 800)}.555.666-77`, name: 'User Role' })
        })
        const token = (await regRes.json()).accessToken

        const res = await fetch(`${BASE_URL}/admin/users`, {
            method: 'GET',
            headers: { Authorization: `Bearer ${token}` }
        })
        expect(res.status).toBe(403) // Forbidden!
    })
})
