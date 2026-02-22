import { TokenManager } from './tokenManager'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export class AuthService {
    static async request(endpoint: string, options: RequestInit = {}) {
        let token = TokenManager.getToken()

        // Optimistic refresh logic could be added here if token.isExpired

        const headers = {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers
        }

        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers
        })

        if (!response.ok) {
            // If 401, we might want to trigger a global logout event or try to refresh
            if (response.status === 401 && endpoint !== '/auth/login' && endpoint !== '/auth/refresh') {
                const refreshed = await this.refreshToken()
                if (refreshed) {
                    // Retry once with new token
                    const newHeaders = { ...headers, Authorization: `Bearer ${TokenManager.getToken()}` }
                    return fetch(`${API_URL}${endpoint}`, { ...options, headers: newHeaders })
                } else {
                    window.dispatchEvent(new Event('session-expired'))
                    throw new Error('Session expired')
                }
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
                // Cookies are sent automatically if credentials include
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
