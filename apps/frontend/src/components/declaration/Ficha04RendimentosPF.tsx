import React from 'react'
import { useDeclarationStore } from '../../infrastructure/storage/declarationStore'
import { Users2 } from 'lucide-react'

// Render stub for now, full form follows the same Array pattern
export function Ficha04RendimentosPF() {
    const { activeDeclaration } = useDeclarationStore()

    return (
        <div className="max-w-5xl space-y-8 pb-12">
            <div className="flex justify-between items-start">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
                        <Users2 className="text-blue-600" /> Rendimentos Tributáveis de PF / Exterior
                    </h2>
                    <p className="text-slate-500 mt-1">Trabalho autônomo, aluguéis, pensão alimentícia e Carnê-Leão.</p>
                </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 p-6 rounded-xl">
                <h3 className="font-semibold text-amber-800">Módulo em Desenvolvimento</h3>
                <p className="text-amber-700 text-sm mt-2">
                    Esta ficha está sendo conectada ao módulo Carnê-Leão do `fiscal-core`.
                    Você poderá integrar os resultados do preenchimento mensal diretamente na declaração de ajuste anual em breve.
                </p>
            </div>

        </div>
    )
}
