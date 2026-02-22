import React, { useEffect, useState } from 'react'
import { AuthService } from '../../infrastructure/auth/authService'
import { toast } from 'sonner'
import { Activity, Plus, FileText, CheckCircle2 } from 'lucide-react' // Requires lucide-react

export function DashboardPage() {
    const [declarations, setDeclarations] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function load() {
            try {
                const res = await AuthService.request('/declarations?limit=5')
                setDeclarations(res.data)
            } catch (err) {
                toast.error('Erro ao listar declarações')
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [])

    const startNewDeclaration = async () => {
        try {
            const year = new Date().getFullYear() // e.g 2024
            const res = await AuthService.request('/declarations', {
                method: 'POST',
                body: JSON.stringify({ taxYear: year })
            })
            toast.success('Nova declaração iniciada!')
            // navigate(`/declarations/${res.declaration.id}`) -> TODO Phase 4
        } catch (err: any) {
            toast.error(err.message || 'Erro ao criar declaração')
        }
    }

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                    <p className="text-slate-500 text-sm mt-1">Bem-vindo ao Painel Principal</p>
                </div>
                <button
                    onClick={startNewDeclaration}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium shadow-sm flex items-center gap-2"
                >
                    <Plus size={18} />
                    Nova Declaração
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border shadow-sm">
                    <div className="flex items-center gap-3 text-emerald-600 mb-2">
                        <CheckCircle2 size={24} />
                        <h3 className="font-semibold text-slate-800 dark:text-slate-200">Finalizadas</h3>
                    </div>
                    <p className="text-3xl font-bold">0</p>
                </div>

                <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border shadow-sm">
                    <div className="flex items-center gap-3 text-amber-500 mb-2">
                        <Activity size={24} />
                        <h3 className="font-semibold text-slate-800 dark:text-slate-200">Em Rascunho</h3>
                    </div>
                    <p className="text-3xl font-bold">{declarations.filter(d => d.status === 'DRAFT').length}</p>
                </div>
            </div>

            {/* Recentes */}
            <h2 className="text-xl font-semibold mt-8 mb-4">Declarações Recentes</h2>
            <div className="bg-white dark:bg-slate-900 border rounded-xl shadow-sm overflow-hidden">
                {loading ? (
                    <div className="p-8 text-center text-slate-500">Carregando...</div>
                ) : declarations.length === 0 ? (
                    <div className="p-12 text-center flex flex-col items-center">
                        <FileText size={48} className="text-slate-300 mb-4" />
                        <p className="text-slate-500">Nenhuma declaração encontrada. Comece uma nova hoje!</p>
                    </div>
                ) : (
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 dark:bg-slate-800/50 border-b">
                                <th className="p-4 font-semibold text-sm">Ano Calendário</th>
                                <th className="p-4 font-semibold text-sm">Status</th>
                                <th className="p-4 font-semibold text-sm text-right">Ação</th>
                            </tr>
                        </thead>
                        <tbody>
                            {declarations.map(decl => (
                                <tr key={decl.id} className="border-b last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                                    <td className="p-4 font-medium">{decl.taxYear}</td>
                                    <td className="p-4">
                                        <span className="px-2 py-1 bg-amber-100 text-amber-800 text-xs font-semibold rounded-full">
                                            {decl.status}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right">
                                        <button className="text-blue-600 hover:text-blue-800 font-medium text-sm">Editar</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    )
}
