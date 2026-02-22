import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../infrastructure/auth/AuthContext'

export function SessionExpiredModal() {
    const [isOpen, setIsOpen] = useState(false)
    const navigate = useNavigate()
    const { logout } = useAuth()

    useEffect(() => {
        const handleExpired = () => setIsOpen(true)
        window.addEventListener('session-expired', handleExpired)
        return () => window.removeEventListener('session-expired', handleExpired)
    }, [])

    const handleLogin = () => {
        setIsOpen(false)
        logout()
        navigate('/login')
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white dark:bg-slate-900 border p-6 rounded-xl shadow-xl max-w-sm w-full mx-4 animate-in fade-in zoom-in duration-200">
                <h2 className="text-xl font-bold mb-2">Sessão Expirada</h2>
                <p className="text-slate-500 mb-6">
                    Sua sessão expirou por inatividade ou por motivo de segurança. Por favor, faça login novamente para continuar.
                </p>
                <button
                    onClick={handleLogin}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                >
                    Fazer Login Novamente
                </button>
            </div>
        </div>
    )
}
