import React from 'react'
import { useDeclarationStore } from '../../infrastructure/storage/declarationStore'
import { Save } from 'lucide-react'

export function Ficha05RendimentosIsentos() {
    const { activeDeclaration, updateSection } = useDeclarationStore()
    const data = activeDeclaration?.exemptIncomes || []

    // Example placeholder for Rendimentos Isentos e Não Tributáveis
    return (
        <div className="space-y-6">
            <div className="border-b pb-4">
                <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">Ficha 05 - Rendimentos Isentos e Não Tributáveis</h2>
                <p className="text-slate-500 text-sm mt-1">
                    Declare aqui rendimentos como bolsas de estudo, lucro presumido, lucros e dividendos, FGTS, etc.
                </p>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 p-4 rounded-lg text-sm">
                <p>A nova tabela de isenção de 2024 abrange também outros tipos de proventos. Mantenha os comprovantes.</p>
            </div>

            <div className="border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <p className="text-slate-500 text-sm">Nenhum rendimento isento cadastrado.</p>
                <button className="mt-4 px-4 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 rounded text-sm font-medium transition-colors">
                    + Novo Rendimento Isento
                </button>
            </div>

        </div>
    )
}
