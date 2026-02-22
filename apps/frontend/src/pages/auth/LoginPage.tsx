import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../infrastructure/auth/AuthContext'
import { AuthService } from '../../infrastructure/auth/authService'
import { toast } from 'sonner' // Requires Shadcn or Sonner installed

const loginSchema = z.object({
    email: z.string().email('Email inválido'),
    password: z.string().min(1, 'A senha é obrigatória'),
})

type LoginForm = z.infer<typeof loginSchema>

export function LoginPage() {
    const { login } = useAuth()
    const navigate = useNavigate()
    const [loading, setLoading] = useState(false)

    const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
        resolver: zodResolver(loginSchema),
    })

    const onSubmit = async (data: LoginForm) => {
        try {
            setLoading(true)
            const res = await AuthService.request('/auth/login', {
                method: 'POST',
                body: JSON.stringify(data),
            })
            login(res.accessToken, res.user)
            toast.success('Login realizado com sucesso!')
            navigate('/dashboard', { replace: true })
        } catch (err: any) {
            toast.error(err.message || 'Falha ao realizar login')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="w-full">
            <div className="text-center mb-8">
                <h1 className="text-2xl font-bold">Acessar Sistema</h1>
                <p className="text-slate-500 font-medium">Faça login para continuar</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium mb-1" htmlFor="email">E-mail</label>
                    <input
                        {...register('email')}
                        type="email"
                        id="email"
                        className="w-full rounded-md border p-2 focus:ring-1 focus:ring-blue-600 focus:outline-none bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                        placeholder="contato@exemplo.com.br"
                    />
                    {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
                </div>

                <div>
                    <div className="flex justify-between">
                        <label className="block text-sm font-medium mb-1" htmlFor="password">Senha</label>
                        {/* <Link to="/forgot-password" className="text-sm text-blue-600 hover:underline">Esqueceu a senha?</Link> */}
                    </div>
                    <input
                        {...register('password')}
                        type="password"
                        id="password"
                        className="w-full rounded-md border p-2 focus:ring-1 focus:ring-blue-600 focus:outline-none bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                        placeholder="••••••••"
                    />
                    {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>}
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 text-white font-semibold rounded-md p-2 mt-4 hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                    {loading ? 'Entrando...' : 'Entrar'}
                </button>
            </form>

            <div className="mt-6 text-center text-sm">
                Não tem uma conta? <Link to="/register" className="text-blue-600 font-medium hover:underline">Registre-se gratuitamente</Link>
            </div>
        </div>
    )
}
