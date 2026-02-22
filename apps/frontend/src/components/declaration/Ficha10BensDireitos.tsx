import React from 'react'
import { Info } from 'lucide-react'

export function Ficha10BensDireitos() {
    return (
        <div className="space-y-6">
            <div className="border-b pb-4">
                <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">Ficha 10 - Bens e Direitos</h2>
                <p className="text-slate-500 text-sm mt-1">
                    Imóveis, veículos, saldos bancários e consórcios.
                </p>
            </div>

            <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-lg flex gap-3 text-sm text-slate-600 dark:text-slate-300">
                <Info className="flex-shrink-0" size={18} />
                <p>Não esqueça de informar os saldos exatos contidos nos informes de rendimentos bancários de 31/12/2023 e 31/12/2024.</p>
            </div>

            <div className="border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <p className="text-slate-500 text-sm">Nenhum bem cadastrado.</p>
                <button className="mt-4 px-4 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 rounded text-sm font-medium transition-colors">
                    + Novo Bem / Direito
                </button>
            </div>
        </div>
    )
}
