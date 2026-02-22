import { TokenManager } from './tokenManager'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export class AuthService {
    static async request(endpoint: string, options: RequestInit = {}) {
        const token = TokenManager.getToken()

        // Proactive token refresh: if token is about to expire, refresh first
        if (token && TokenManager.isTokenExpired(token) && endpoint !== '/auth/refresh') {
            await this.refreshToken()
        }

        const currentToken = TokenManager.getToken()
        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            ...(currentToken ? { Authorization: `Bearer ${currentToken}` } : {}),
            ...(options.headers as Record<string, string> || {})
        }

        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers,
            credentials: 'include', // Send cookies (refresh token)
        })

        if (!response.ok) {
            // If 401, attempt refresh and retry once
            if (response.status === 401 && endpoint !== '/auth/login' && endpoint !== '/auth/refresh' && endpoint !== '/auth/google') {
                const refreshed = await this.refreshToken()
                if (refreshed) {
                    const retryHeaders = { ...headers, Authorization: `Bearer ${TokenManager.getToken()}` }
                    const retryResponse = await fetch(`${API_URL}${endpoint}`, {
                        ...options,
                        headers: retryHeaders,
                        credentials: 'include',
                    })
                    if (retryResponse.ok) {
                        return retryResponse.json()
                    }
                }
                window.dispatchEvent(new Event('session-expired'))
                throw new Error('Session expired')
            }

            const errorData = await response.json().catch(() => ({}))
            throw new Error(errorData.error || errorData.message || 'Request failed')
        }

        return response.json()
    }

    static async refreshToken() {
        try {
            const response = await fetch(`${API_URL}/auth/refresh`, {
                method: 'POST',
                credentials: 'include', // Send httpOnly cookie
            })
            if (!response.ok) return false
            const data = await response.json()
            TokenManager.setToken(data.accessToken)
            return true
        } catch {
            return false
        }
    }

    static async logout() {
        try {
            await this.request('/auth/logout', { method: 'POST' })
        } finally {
            TokenManager.clearToken()
        }
    }
}
