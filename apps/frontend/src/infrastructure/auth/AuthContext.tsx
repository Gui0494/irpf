import React, { createContext, useContext, useState, useEffect } from 'react'
import { AuthService } from './authService'
import { TokenManager } from './tokenManager'

export type User = {
    id: string
    name: string
    email: string
    role?: string
    avatarUrl?: string | null
    authProvider?: string
    needsCpf?: boolean
}

type AuthContextType = {
    user: User | null
    isLoading: boolean
    isAuthenticated: boolean
    login: (token: string, userData: User) => void
    logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        // Initialize dark mode from localStorage
        const savedTheme = localStorage.getItem('theme')
        if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            document.documentElement.classList.add('dark')
        }

        const initAuth = async () => {
            const token = TokenManager.getToken()
            if (!token) {
                setIsLoading(false)
                return
            }

            try {
                const data = await AuthService.request('/auth/me')
                setUser(data.user)
            } catch (err) {
                // me endpoint failed (maybe token expired)
                const refreshed = await AuthService.refreshToken()
                if (refreshed) {
                    try {
                        const retryData = await AuthService.request('/auth/me')
                        setUser(retryData.user)
                    } catch {
                        TokenManager.clearToken()
                        setUser(null)
                    }
                } else {
                    TokenManager.clearToken()
                    setUser(null)
                }
            } finally {
                setIsLoading(false)
            }
        }

        initAuth()

        const handleSessionExpired = () => {
            TokenManager.clearToken()
            setUser(null)
        }

        window.addEventListener('session-expired', handleSessionExpired)
        return () => window.removeEventListener('session-expired', handleSessionExpired)
    }, [])

    const login = (token: string, userData: User) => {
        TokenManager.setToken(token)
        setUser(userData)
    }

    const logout = async () => {
        try {
            await AuthService.logout()
        } finally {
            setUser(null)
        }
    }

    return (
        <AuthContext.Provider value={{
            user,
            isLoading,
            isAuthenticated: !!user,
            login,
            logout
        }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext)
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}
