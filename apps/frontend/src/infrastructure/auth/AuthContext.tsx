import React, { createContext, useContext, useState, useEffect } from 'react'
import { AuthService } from './authService'
import { TokenManager } from './tokenManager'

export type User = {
    id: string
    name: string
    email: string
    role?: string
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
                    const retryData = await AuthService.request('/auth/me')
                    setUser(retryData.user)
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
        await AuthService.logout()
        setUser(null)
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
