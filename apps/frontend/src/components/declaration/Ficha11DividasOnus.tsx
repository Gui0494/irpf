import React from 'react'
import { Info } from 'lucide-react'

export function Ficha11DividasOnus() {
    return (
        <div className="space-y-6">
            <div className="border-b pb-4">
                <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">Ficha 11 - Dívidas e Ônus Reais</h2>
                <p className="text-slate-500 text-sm mt-1">
                    Empréstimos, financiamentos e dívidas bancárias superiores a R$ 5.000,00.
                </p>
            </div>

            <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-lg flex gap-3 text-sm text-slate-600 dark:text-slate-300">
                <Info className="flex-shrink-0" size={18} />
                <p>Não incluir consórcios ou alienações fiduciárias em que o bem é dado em garantia. Estes entram em Bens e Direitos.</p>
            </div>

            <div className="border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <p className="text-slate-500 text-sm">Nenhuma dívida cadastrada.</p>
                <button className="mt-4 px-4 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 rounded text-sm font-medium transition-colors">
                    + Nova Dívida
                </button>
            </div>
        </div>
    )
}
