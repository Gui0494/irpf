import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../infrastructure/auth/AuthContext'
import { AuthService } from '../../infrastructure/auth/authService'
import { GoogleAuthService, GoogleCredentialResponse } from '../../infrastructure/auth/googleAuth'
import { toast } from 'sonner'
import { validateCPF, formatCPF } from 'fiscal-core'
import { Eye, EyeOff, Mail, Lock, User, CreditCard, ArrowRight, Shield, Loader2, Check, X } from 'lucide-react'

const registerSchema = z.object({
    name: z.string().min(2, 'O nome deve ter pelo menos 2 caracteres'),
    email: z.string().email('Email invalido'),
    cpf: z.string().refine(val => validateCPF(val), { message: 'CPF invalido' }),
    password: z.string().min(8, 'A senha deve ter pelo menos 8 caracteres'),
    confirmPassword: z.string()
}).refine(data => data.password === data.confirmPassword, {
    message: 'As senhas nao coincidem',
    path: ['confirmPassword']
})

type RegisterForm = z.infer<typeof registerSchema>

function getPasswordStrength(password: string): { score: number; label: string; color: string } {
    let score = 0
    if (password.length >= 8) score++
    if (password.length >= 12) score++
    if (/[A-Z]/.test(password)) score++
    if (/[0-9]/.test(password)) score++
    if (/[^A-Za-z0-9]/.test(password)) score++

    if (score <= 1) return { score, label: 'Fraca', color: 'bg-red-500' }
    if (score <= 2) return { score, label: 'Razoavel', color: 'bg-orange-500' }
    if (score <= 3) return { score, label: 'Boa', color: 'bg-yellow-500' }
    if (score <= 4) return { score, label: 'Forte', color: 'bg-emerald-500' }
    return { score, label: 'Excelente', color: 'bg-emerald-600' }
}

const passwordRules = [
    { test: (p: string) => p.length >= 8, label: 'Minimo 8 caracteres' },
    { test: (p: string) => /[A-Z]/.test(p), label: 'Uma letra maiuscula' },
    { test: (p: string) => /[0-9]/.test(p), label: 'Um numero' },
    { test: (p: string) => /[^A-Za-z0-9]/.test(p), label: 'Um caractere especial' },
]

export function RegisterPage() {
    const { login } = useAuth()
    const navigate = useNavigate()
    const [loading, setLoading] = useState(false)
    const [googleLoading, setGoogleLoading] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const googleButtonRef = useRef<HTMLDivElement>(null)

    const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<RegisterForm>({
        resolver: zodResolver(registerSchema),
    })

    const password = watch('password', '')
    const strength = useMemo(() => getPasswordStrength(password), [password])

    const handleGoogleCallback = useCallback(async (response: GoogleCredentialResponse) => {
        try {
            setGoogleLoading(true)
            const res = await AuthService.request('/auth/google', {
                method: 'POST',
                body: JSON.stringify({ credential: response.credential }),
            })
            login(res.accessToken, res.user)
            toast.success('Conta criada com Google com sucesso!')
            navigate('/dashboard', { replace: true })
        } catch (err: any) {
            toast.error(err.message || 'Falha ao criar conta com Google')
        } finally {
            setGoogleLoading(false)
        }
    }, [login, navigate])

    useEffect(() => {
        if (GoogleAuthService.isAvailable()) {
            GoogleAuthService.initialize(handleGoogleCallback)
            if (googleButtonRef.current) {
                GoogleAuthService.renderButton(googleButtonRef.current)
            }
        }
    }, [handleGoogleCallback])

    const onSubmit = async (data: RegisterForm) => {
        try {
            setLoading(true)
            const res = await AuthService.request('/auth/register', {
                method: 'POST',
                body: JSON.stringify({
                    name: data.name,
                    email: data.email,
                    cpf: data.cpf,
                    password: data.password
                }),
            })
            login(res.accessToken, res.user)
            toast.success('Conta criada com sucesso!')
            navigate('/dashboard', { replace: true })
        } catch (err: any) {
            toast.error(err.message || 'Falha ao criar conta')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="w-full animate-fade-in">
            {/* Header */}
            <div className="text-center mb-6">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800/30 mb-4">
                    <Shield className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">Cadastro protegido</span>
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Criar sua conta
                </h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                    Comece suas declaracoes profissionais
                </p>
            </div>

            {/* Google Sign-Up */}
            <div className="mb-5">
                {GoogleAuthService.isAvailable() ? (
                    <div ref={googleButtonRef} className="w-full flex justify-center" />
                ) : (
                    <button
                        type="button"
                        disabled={googleLoading}
                        onClick={() => toast.info('Configure VITE_GOOGLE_CLIENT_ID para habilitar login com Google')}
                        className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 transition-all duration-200 font-medium text-sm text-slate-700 dark:text-slate-200 shadow-soft hover:shadow-card"
                    >
                        {googleLoading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                            </svg>
                        )}
                        Continuar com Google
                    </button>
                )}
            </div>

            {/* Divider */}
            <div className="relative mb-5">
                <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-200 dark:border-slate-700" />
                </div>
                <div className="relative flex justify-center text-xs">
                    <span className="px-3 bg-white/90 dark:bg-slate-900/90 text-slate-400 font-medium">
                        ou cadastre com e-mail
                    </span>
                </div>
            </div>

            {/* Registration Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
                {/* Name */}
                <div>
                    <label className="block text-sm font-medium mb-1.5 text-slate-700 dark:text-slate-300">Nome Completo</label>
                    <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            {...register('name')}
                            autoComplete="name"
                            className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 pl-10 pr-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:outline-none bg-white dark:bg-slate-800 transition-all duration-200 placeholder:text-slate-400"
                            placeholder="Joao da Silva"
                        />
                    </div>
                    {errors.name && <p className="text-red-500 text-xs mt-1 font-medium">{errors.name.message}</p>}
                </div>

                {/* Email */}
                <div>
                    <label className="block text-sm font-medium mb-1.5 text-slate-700 dark:text-slate-300">E-mail</label>
                    <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            {...register('email')}
                            type="email"
                            autoComplete="email"
                            className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 pl-10 pr-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:outline-none bg-white dark:bg-slate-800 transition-all duration-200 placeholder:text-slate-400"
                            placeholder="contato@exemplo.com.br"
                        />
                    </div>
                    {errors.email && <p className="text-red-500 text-xs mt-1 font-medium">{errors.email.message}</p>}
                </div>

                {/* CPF */}
                <div>
                    <label className="block text-sm font-medium mb-1.5 text-slate-700 dark:text-slate-300">CPF</label>
                    <div className="relative">
                        <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            {...register('cpf', {
                                onChange: e => setValue('cpf', formatCPF(e.target.value))
                            })}
                            autoComplete="off"
                            className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 pl-10 pr-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:outline-none bg-white dark:bg-slate-800 transition-all duration-200 placeholder:text-slate-400"
                            placeholder="000.000.000-00"
                            maxLength={14}
                        />
                    </div>
                    {errors.cpf && <p className="text-red-500 text-xs mt-1 font-medium">{errors.cpf.message}</p>}
                </div>

                {/* Password */}
                <div>
                    <label className="block text-sm font-medium mb-1.5 text-slate-700 dark:text-slate-300">Senha</label>
                    <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            {...register('password')}
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 pl-10 pr-11 py-2.5 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:outline-none bg-white dark:bg-slate-800 transition-all duration-200 placeholder:text-slate-400"
                            placeholder="Crie uma senha forte"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                            tabIndex={-1}
                        >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                    </div>
                    {errors.password && <p className="text-red-500 text-xs mt-1 font-medium">{errors.password.message}</p>}

                    {/* Password Strength Meter */}
                    {password.length > 0 && (
                        <div className="mt-2 space-y-2 animate-fade-in">
                            <div className="flex items-center gap-2">
                                <div className="flex-1 flex gap-1">
                                    {[1, 2, 3, 4, 5].map(i => (
                                        <div
                                            key={i}
                                            className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                                                i <= strength.score ? strength.color : 'bg-slate-200 dark:bg-slate-700'
                                            }`}
                                        />
                                    ))}
                                </div>
                                <span className={`text-xs font-semibold ${
                                    strength.score <= 1 ? 'text-red-500' :
                                    strength.score <= 2 ? 'text-orange-500' :
                                    strength.score <= 3 ? 'text-yellow-600' : 'text-emerald-600'
                                }`}>
                                    {strength.label}
                                </span>
                            </div>
                            <div className="grid grid-cols-2 gap-1">
                                {passwordRules.map(rule => (
                                    <div key={rule.label} className="flex items-center gap-1.5">
                                        {rule.test(password) ? (
                                            <Check className="w-3 h-3 text-emerald-500 flex-shrink-0" />
                                        ) : (
                                            <X className="w-3 h-3 text-slate-300 flex-shrink-0" />
                                        )}
                                        <span className={`text-[11px] ${
                                            rule.test(password) ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
                                        }`}>
                                            {rule.label}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Confirm Password */}
                <div>
                    <label className="block text-sm font-medium mb-1.5 text-slate-700 dark:text-slate-300">Confirmar Senha</label>
                    <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            {...register('confirmPassword')}
                            type={showConfirmPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 pl-10 pr-11 py-2.5 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:outline-none bg-white dark:bg-slate-800 transition-all duration-200 placeholder:text-slate-400"
                            placeholder="Repita sua senha"
                        />
                        <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                            tabIndex={-1}
                        >
                            {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                    </div>
                    {errors.confirmPassword && <p className="text-red-500 text-xs mt-1 font-medium">{errors.confirmPassword.message}</p>}
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-2 gradient-primary-light text-white font-semibold rounded-xl py-2.5 mt-2 hover:opacity-90 disabled:opacity-50 transition-all duration-200 shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40 active:scale-[0.98]"
                >
                    {loading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                        <>
                            Criar conta
                            <ArrowRight className="w-4 h-4" />
                        </>
                    )}
                </button>
            </form>

            {/* Terms notice */}
            <p className="text-[11px] text-slate-400 dark:text-slate-500 text-center mt-4 leading-relaxed">
                Ao criar sua conta, voce concorda com nossos{' '}
                <span className="text-blue-600 dark:text-blue-400 cursor-pointer hover:underline">Termos de Uso</span>
                {' '}e{' '}
                <span className="text-blue-600 dark:text-blue-400 cursor-pointer hover:underline">Politica de Privacidade</span>.
            </p>

            <div className="mt-4 text-center text-sm">
                <span className="text-slate-500 dark:text-slate-400">Ja tem uma conta? </span>
                <Link to="/login" className="text-blue-600 dark:text-blue-400 font-semibold hover:text-blue-700 dark:hover:text-blue-300 transition-colors">
                    Fazer login
                </Link>
            </div>
        </div>
    )
}
