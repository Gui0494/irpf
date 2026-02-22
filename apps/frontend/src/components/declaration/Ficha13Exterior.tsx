import React from 'react'
import { Info } from 'lucide-react'

export function Ficha13Exterior() {
    return (
        <div className="space-y-6">
            <div className="border-b pb-4">
                <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">Ficha 13 - Bens no Exterior (Offshore)</h2>
                <p className="text-slate-500 text-sm mt-1">
                    Novas regras cambiais de 2024 (Lei 14.754/2023) para tributação anual obrigatória.
                </p>
            </div>

            <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg flex gap-3 text-sm text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900/50">
                <Info className="flex-shrink-0" size={18} />
                <p>A Lei das Offshores introduziu a tributação periódica de trusts e fundos no exterior. A omissão gera multas gravíssimas.</p>
            </div>

            <div className="border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <p className="text-slate-500 text-sm">Nenhum investimento externo.</p>
                <button className="mt-4 px-4 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 rounded text-sm font-medium transition-colors">
                    + Novo Trust / Offshore
                </button>
            </div>
        </div>
    )
}
