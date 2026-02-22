import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../infrastructure/auth/AuthContext'
import { AuthService } from '../../infrastructure/auth/authService'
import { toast } from 'sonner'
import {
    Plus,
    FileText,
    CheckCircle2,
    Clock,
    AlertTriangle,
    ArrowRight,
    Shield,
    Calculator,
    TrendingUp,
    Calendar,
    Loader2,
    PenLine,
} from 'lucide-react'

const statusConfig: Record<string, { label: string; bg: string; text: string; icon: React.ElementType }> = {
    DRAFT: { label: 'Rascunho', bg: 'bg-amber-50 dark:bg-amber-900/20', text: 'text-amber-700 dark:text-amber-400', icon: Clock },
    COMPLETE: { label: 'Completa', bg: 'bg-blue-50 dark:bg-blue-900/20', text: 'text-blue-700 dark:text-blue-400', icon: CheckCircle2 },
    FINALIZED: { label: 'Finalizada', bg: 'bg-emerald-50 dark:bg-emerald-900/20', text: 'text-emerald-700 dark:text-emerald-400', icon: CheckCircle2 },
}

export function DashboardPage() {
    const { user } = useAuth()
    const navigate = useNavigate()
    const [declarations, setDeclarations] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [creating, setCreating] = useState(false)

    useEffect(() => {
        async function load() {
            try {
                const res = await AuthService.request('/declarations?limit=10')
                setDeclarations(res.data || [])
            } catch {
                toast.error('Erro ao listar declaracoes')
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [])

    const startNewDeclaration = async () => {
        try {
            setCreating(true)
            const year = new Date().getFullYear()
            const res = await AuthService.request('/declarations', {
                method: 'POST',
                body: JSON.stringify({ taxYear: year })
            })
            toast.success('Nova declaracao iniciada!')
            if (res.declaration?.id) {
                navigate(`/declarations/${res.declaration.id}`)
            }
        } catch (err: any) {
            toast.error(err.message || 'Erro ao criar declaracao')
        } finally {
            setCreating(false)
        }
    }

    const finalized = declarations.filter(d => d.status === 'FINALIZED').length
    const drafts = declarations.filter(d => d.status === 'DRAFT').length
    const total = declarations.length

    const firstName = user?.name?.split(' ')[0] || 'Usuario'
    const currentYear = new Date().getFullYear()

    return (
        <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
            {/* Welcome Banner */}
            <div className="relative overflow-hidden rounded-2xl gradient-primary p-6 md:p-8">
                {/* Background decorations */}
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-emerald-400 blur-3xl" />
                    <div className="absolute bottom-0 left-20 w-48 h-48 rounded-full bg-blue-400 blur-3xl" />
                </div>

                <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-white">
                            Ola, {firstName}!
                        </h1>
                        <p className="text-blue-200 mt-1 text-sm md:text-base">
                            Gerencie suas declaracoes de Imposto de Renda {currentYear} com precisao e seguranca.
                        </p>
                        <div className="flex items-center gap-4 mt-3">
                            <div className="flex items-center gap-1.5 text-emerald-300 text-xs">
                                <Shield className="w-3.5 h-3.5" />
                                <span>Dados protegidos</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-emerald-300 text-xs">
                                <Calculator className="w-3.5 h-3.5" />
                                <span>Calculos precisos</span>
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={startNewDeclaration}
                        disabled={creating}
                        className="flex items-center gap-2 bg-white text-blue-900 px-5 py-2.5 rounded-xl font-semibold text-sm shadow-lg hover:shadow-xl hover:bg-blue-50 transition-all duration-200 active:scale-[0.98] disabled:opacity-50 self-start md:self-center"
                    >
                        {creating ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <Plus className="w-4 h-4" />
                        )}
                        Nova Declaracao {currentYear}
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 stagger-children">
                <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-card hover:shadow-elevated transition-shadow duration-200">
                    <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center">
                            <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <span className="text-xs font-medium text-slate-400">Total</span>
                    </div>
                    <p className="text-3xl font-bold text-slate-900 dark:text-white">{total}</p>
                    <p className="text-xs text-slate-500 mt-1">Declaracoes criadas</p>
                </div>

                <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-card hover:shadow-elevated transition-shadow duration-200">
                    <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center">
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <span className="text-xs font-medium text-slate-400">Concluidas</span>
                    </div>
                    <p className="text-3xl font-bold text-slate-900 dark:text-white">{finalized}</p>
                    <p className="text-xs text-slate-500 mt-1">Declaracoes finalizadas</p>
                </div>

                <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-card hover:shadow-elevated transition-shadow duration-200">
                    <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center">
                            <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                        </div>
                        <span className="text-xs font-medium text-slate-400">Pendentes</span>
                    </div>
                    <p className="text-3xl font-bold text-slate-900 dark:text-white">{drafts}</p>
                    <p className="text-xs text-slate-500 mt-1">Em rascunho</p>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <button
                    onClick={startNewDeclaration}
                    disabled={creating}
                    className="flex items-center gap-3 p-4 rounded-xl border-2 border-dashed border-blue-200 dark:border-blue-800/50 bg-blue-50/50 dark:bg-blue-900/10 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all duration-200 text-left group"
                >
                    <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center group-hover:scale-105 transition-transform">
                        <Plus className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-blue-900 dark:text-blue-300">Nova Declaracao</p>
                        <p className="text-xs text-blue-600/70 dark:text-blue-400/60">Ano-base {currentYear}</p>
                    </div>
                </button>

                <button className="flex items-center gap-3 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:shadow-card transition-all duration-200 text-left group">
                    <div className="w-10 h-10 rounded-lg bg-violet-50 dark:bg-violet-900/20 flex items-center justify-center group-hover:scale-105 transition-transform">
                        <Calculator className="w-5 h-5 text-violet-600 dark:text-violet-400" />
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">Simular IR</p>
                        <p className="text-xs text-slate-500">Calcule seu imposto</p>
                    </div>
                </button>

                <button className="flex items-center gap-3 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:shadow-card transition-all duration-200 text-left group">
                    <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center group-hover:scale-105 transition-transform">
                        <TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">Ganhos de Capital</p>
                        <p className="text-xs text-slate-500">Renda variavel</p>
                    </div>
                </button>
            </div>

            {/* Declarations Table */}
            <div>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Declaracoes Recentes</h2>
                    {declarations.length > 0 && (
                        <button className="text-sm text-blue-600 dark:text-blue-400 font-medium hover:text-blue-700 dark:hover:text-blue-300 flex items-center gap-1 transition-colors">
                            Ver todas <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-card overflow-hidden">
                    {loading ? (
                        <div className="p-12 text-center">
                            <Loader2 className="w-8 h-8 text-blue-500 animate-spin mx-auto mb-3" />
                            <p className="text-sm text-slate-500">Carregando declaracoes...</p>
                        </div>
                    ) : declarations.length === 0 ? (
                        <div className="p-12 text-center flex flex-col items-center animate-fade-in">
                            <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
                                <FileText className="w-8 h-8 text-slate-300 dark:text-slate-600" />
                            </div>
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1">
                                Nenhuma declaracao ainda
                            </h3>
                            <p className="text-xs text-slate-500 mb-4 max-w-xs">
                                Comece criando sua primeira declaracao de Imposto de Renda. Nosso sistema vai guiar voce em cada etapa.
                            </p>
                            <button
                                onClick={startNewDeclaration}
                                disabled={creating}
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg gradient-primary-light text-white text-sm font-medium shadow-lg shadow-blue-600/20 hover:shadow-blue-600/30 transition-all active:scale-[0.98]"
                            >
                                <Plus className="w-4 h-4" />
                                Criar primeira declaracao
                            </button>
                        </div>
                    ) : (
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                                    <th className="px-5 py-3 font-semibold text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider">Ano</th>
                                    <th className="px-5 py-3 font-semibold text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</th>
                                    <th className="px-5 py-3 font-semibold text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider">Atualizado</th>
                                    <th className="px-5 py-3 font-semibold text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">Acao</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {declarations.map((decl) => {
                                    const status = statusConfig[decl.status] || statusConfig.DRAFT
                                    const StatusIcon = status.icon
                                    return (
                                        <tr
                                            key={decl.id}
                                            className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors cursor-pointer"
                                            onClick={() => navigate(`/declarations/${decl.id}`)}
                                        >
                                            <td className="px-5 py-3.5">
                                                <div className="flex items-center gap-2.5">
                                                    <Calendar className="w-4 h-4 text-slate-400" />
                                                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                                                        {decl.taxYear}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${status.bg} ${status.text}`}>
                                                    <StatusIcon className="w-3 h-3" />
                                                    {status.label}
                                                </span>
                                            </td>
                                            <td className="px-5 py-3.5 text-sm text-slate-500">
                                                {decl.updatedAt ? new Date(decl.updatedAt).toLocaleDateString('pt-BR') : '-'}
                                            </td>
                                            <td className="px-5 py-3.5 text-right">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation()
                                                        navigate(`/declarations/${decl.id}`)
                                                    }}
                                                    className="inline-flex items-center gap-1.5 text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium transition-colors"
                                                >
                                                    <PenLine className="w-3.5 h-3.5" />
                                                    Editar
                                                </button>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* Deadline Warning */}
            <div className="rounded-xl border border-amber-200 dark:border-amber-800/30 bg-amber-50 dark:bg-amber-900/10 p-4 flex items-start gap-3 animate-fade-in">
                <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                    <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">
                        Prazo de entrega: 30 de maio de {currentYear + 1}
                    </p>
                    <p className="text-xs text-amber-700/70 dark:text-amber-400/60 mt-0.5">
                        Declaracoes enviadas apos o prazo estao sujeitas a multa minima de R$ 165,74.
                        Tabelas atualizadas conforme IN RFB 2.255/2025.
                    </p>
                </div>
            </div>
        </div>
    )
}
