import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { Mail, ArrowLeft, KeyRound, Loader2, CheckCircle2 } from 'lucide-react'

export function ForgotPasswordPage() {
    const [email, setEmail] = useState('')
    const [loading, setLoading] = useState(false)
    const [sent, setSent] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!email) {
            toast.error('Informe seu e-mail')
            return
        }
        setLoading(true)
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500))
        setSent(true)
        setLoading(false)
        toast.success('Instrucoes enviadas para seu e-mail')
    }

    if (sent) {
        return (
            <div className="w-full animate-fade-in text-center">
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mb-2">
                    E-mail enviado!
                </h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm mb-6 leading-relaxed">
                    Se o e-mail <strong className="text-slate-700 dark:text-slate-300">{email}</strong> estiver
                    cadastrado, voce recebera instrucoes para redefinir sua senha.
                </p>
                <Link
                    to="/login"
                    className="inline-flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 font-semibold hover:text-blue-700 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Voltar ao login
                </Link>
            </div>
        )
    }

    return (
        <div className="w-full animate-fade-in">
            <div className="text-center mb-8">
                <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center mx-auto mb-4">
                    <KeyRound className="w-7 h-7 text-blue-600 dark:text-blue-400" />
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Recuperar senha
                </h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                    Enviaremos instrucoes para o seu e-mail
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium mb-1.5 text-slate-700 dark:text-slate-300">
                        E-mail cadastrado
                    </label>
                    <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 pl-10 pr-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:outline-none bg-white dark:bg-slate-800 transition-all duration-200 placeholder:text-slate-400"
                            placeholder="contato@exemplo.com.br"
                            autoComplete="email"
                        />
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-2 gradient-primary-light text-white font-semibold rounded-xl py-2.5 mt-2 hover:opacity-90 disabled:opacity-50 transition-all duration-200 shadow-lg shadow-blue-600/25 active:scale-[0.98]"
                >
                    {loading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                        'Enviar instrucoes'
                    )}
                </button>
            </form>

            <div className="mt-6 text-center">
                <Link
                    to="/login"
                    className="inline-flex items-center gap-1.5 text-sm text-blue-600 dark:text-blue-400 font-medium hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
                >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Voltar ao login
                </Link>
            </div>
        </div>
    )
}
