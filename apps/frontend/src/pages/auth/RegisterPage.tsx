import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../infrastructure/auth/AuthContext'
import { AuthService } from '../../infrastructure/auth/authService'
import { toast } from 'sonner'
import { validateCPF, formatCPF } from 'fiscal-core'

// We use the fiscal-core validator directly for CPF!
const registerSchema = z.object({
    name: z.string().min(2, 'O nome deve ter pelo menos 2 caracteres'),
    email: z.string().email('Email inválido'),
    cpf: z.string().refine(val => validateCPF(val), { message: 'CPF inválido' }),
    password: z.string().min(8, 'A senha deve ter pelo menos 8 caracteres'),
    confirmPassword: z.string()
}).refine(data => data.password === data.confirmPassword, {
    message: 'As senhas não coincidem',
    path: ['confirmPassword']
})

type RegisterForm = z.infer<typeof registerSchema>

export function RegisterPage() {
    const { login } = useAuth()
    const navigate = useNavigate()
    const [loading, setLoading] = useState(false)

    const { register, handleSubmit, formState: { errors }, setValue } = useForm<RegisterForm>({
        resolver: zodResolver(registerSchema),
    })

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
        <div className="w-full">
            <div className="text-center mb-8">
                <h1 className="text-2xl font-bold">Criar Conta</h1>
                <p className="text-slate-500 font-medium">Inicie suas declarações profissionais</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium mb-1">Nome Completo</label>
                    <input
                        {...register('name')}
                        className="w-full rounded-md border p-2 focus:ring-1 focus:ring-blue-600"
                        placeholder="João da Silva"
                    />
                    {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">E-mail</label>
                    <input
                        {...register('email')}
                        type="email"
                        className="w-full rounded-md border p-2 focus:ring-1 focus:ring-blue-600"
                        placeholder="contato@exemplo.com.br"
                    />
                    {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">CPF</label>
                    <input
                        {...register('cpf', {
                            onChange: e => setValue('cpf', formatCPF(e.target.value))
                        })}
                        className="w-full rounded-md border p-2 focus:ring-1 focus:ring-blue-600"
                        placeholder="000.000.000-00"
                        maxLength={14}
                    />
                    {errors.cpf && <p className="text-red-500 text-sm mt-1">{errors.cpf.message}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Senha</label>
                        <input
                            {...register('password')}
                            type="password"
                            className="w-full rounded-md border p-2 focus:ring-1 focus:ring-blue-600"
                        />
                        {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Confirmação</label>
                        <input
                            {...register('confirmPassword')}
                            type="password"
                            className="w-full rounded-md border p-2 focus:ring-1 focus:ring-blue-600"
                        />
                        {errors.confirmPassword && <p className="text-red-500 text-sm mt-1">{errors.confirmPassword.message}</p>}
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 text-white font-semibold rounded-md p-2 mt-4 hover:bg-blue-700 disabled:opacity-50"
                >
                    {loading ? 'Criando conta...' : 'Cadastrar'}
                </button>
            </form>

            <div className="mt-6 text-center text-sm">
                Já tem uma conta? <Link to="/login" className="text-blue-600 font-medium hover:underline">Fazer login</Link>
            </div>
        </div>
    )
}
