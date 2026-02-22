import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../infrastructure/auth/AuthContext'
import { Shield, LogIn } from 'lucide-react'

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
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-8 rounded-2xl shadow-elevated max-w-sm w-full mx-4 animate-scale-in text-center">
                <div className="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center mx-auto mb-4">
                    <Shield className="w-7 h-7 text-amber-600 dark:text-amber-400" />
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Sessao Expirada</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
                    Sua sessao expirou por inatividade ou por motivo de seguranca.
                    Faca login novamente para continuar.
                </p>
                <button
                    onClick={handleLogin}
                    className="w-full flex items-center justify-center gap-2 gradient-primary-light text-white font-semibold py-2.5 rounded-xl hover:opacity-90 transition-all shadow-lg shadow-blue-600/25 active:scale-[0.98]"
                >
                    <LogIn className="w-4 h-4" />
                    Fazer Login Novamente
                </button>
            </div>
        </div>
    )
}
