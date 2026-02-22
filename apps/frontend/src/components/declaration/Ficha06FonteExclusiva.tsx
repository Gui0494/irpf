import React from 'react'

export function Ficha06FonteExclusiva() {
    return (
        <div className="space-y-6">
            <div className="border-b pb-4">
                <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">Ficha 06 - Rendimentos Sujeitos à Tributação Exclusiva</h2>
                <p className="text-slate-500 text-sm mt-1">
                    Informe rendimentos de 13º salário, prêmios de loteria, e títulos de capitalização.
                </p>
            </div>

            <div className="border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <p className="text-slate-500 text-sm">Nenhum rendimento de tributação exclusiva cadastrado.</p>
                <button className="mt-4 px-4 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 rounded text-sm font-medium transition-colors">
                    + Novo Rendimento (Exclusivo)
                </button>
            </div>
        </div>
    )
}
