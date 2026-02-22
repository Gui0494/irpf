import React, { useEffect, useState } from 'react'
import { Outlet, useParams, useNavigate } from 'react-router-dom'
import { useDeclarationStore } from '../../infrastructure/storage/declarationStore'
import { AuthService } from '../../infrastructure/auth/authService'
import { ResultPanel } from '../../components/declaration/ResultPanel'
import { StepperNav } from '../../components/declaration/StepperNav'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'

export function DeclarationPage() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { setActiveDeclaration, activeDeclaration } = useDeclarationStore()
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function loadDecl() {
            try {
                setLoading(true)
                // Ensure backend returns the `data` payload mapped for DeclarationState
                const response = await AuthService.request(`/declarations/${id}`)

                // If data is empty string or null, use empty defaults. This requires hydration
                const rawData = typeof response.data === 'string' ? JSON.parse(response.data) : response.data
                const state = rawData || {
                    taxYear: response.taxYear,
                    status: response.status,
                    taxpayer: {},
                    dependents: [],
                    incomePJ: [],
                    incomePF: [],
                    exemptIncome: {},
                    deductions: {},
                    variableIncome: {},
                    assets: [],
                    debts: []
                }

                setActiveDeclaration(id as string, state)
            } catch (err: any) {
                toast.error('Erro ao carregar declaração.')
                navigate('/dashboard')
            } finally {
                setLoading(false)
            }
        }
        if (id) loadDecl()
    }, [id, navigate, setActiveDeclaration])

    if (loading || !activeDeclaration) {
        return (
            <div className="flex items-center justify-center p-20 text-slate-500">
                <Loader2 className="animate-spin mr-2" /> Carregando declaração...
            </div>
        )
    }

    return (
        <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-6rem)] relative">
            <div className="flex-1 flex flex-col bg-white dark:bg-slate-900 border rounded-xl shadow-sm overflow-hidden">
                {/* Top Stepper Navigation */}
                <StepperNav />

                {/* Ficha Content Area */}
                <div className="flex-1 overflow-y-auto p-6 relative">
                    <Outlet />
                </div>
            </div>

            {/* Right Result Panel Float */}
            <div className="w-full lg:w-80 flex-shrink-0">
                <ResultPanel />
            </div>
        </div>
    )
}
