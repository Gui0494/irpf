import React from 'react'
import { useDeclarationStore } from '../../infrastructure/storage/declarationStore'
import { cn } from '../../lib/utils'
import { Save, AlertTriangle } from 'lucide-react'
import { FinalResult } from 'fiscal-core'

export function ResultPanel() {
    const { activeDeclaration, taxResult, isSaving, lastSaved } = useDeclarationStore()

    if (!taxResult) {
        return (
            <div className="h-full bg-white dark:bg-slate-900 border rounded-xl shadow-sm p-6 flex items-center justify-center text-slate-400">
                Iniciando cálculos...
            </div>
        )
    }

    const { optimalModel, simplifiedResult, completeResult, risk } = taxResult

    // Decide which object to show based on the optimal choice
    // Ensure type narrowing handles the potential differences if 'type' differs, but FinalResult properties are robust
    const chosenResult = optimalModel === 'SIMPLIFIED' ? simplifiedResult : completeResult

    const formatBRL = (val: any) => {
        if (!val) return 'R$ 0,00'
        const num = typeof val.toNumber === 'function' ? val.toNumber() : Number(val)
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(num)
    }

    return (
        <div className="h-full bg-slate-800 dark:bg-slate-900 border border-slate-700 text-white rounded-xl shadow-lg flex flex-col overflow-hidden sticky top-6">

            {/* Risk Banner */}
            {risk.level !== 'BAIXO' && (
                <div className={cn(
                    "px-4 py-3 text-sm font-medium flex items-center gap-2",
                    risk.level === 'ALTO' ? "bg-red-500/20 text-red-200" : "bg-amber-500/20 text-amber-200"
                )}>
                    <AlertTriangle size={18} />
                    Risco {risk.level}: {risk.flags.length} avisos
                </div>
            )}

            {/* Main Result Tile */}
            <div className="p-6 border-b border-slate-700">
                <h3 className="text-slate-300 text-sm font-semibold uppercase tracking-wider mb-2">
                    Opção {optimalModel === 'SIMPLIFIED' ? 'Simplificada' : 'Completa'}
                </h3>

                <div className="space-y-1">
                    <p className="text-slate-400 text-sm">
                        {chosenResult.type === 'REFUND' ? 'Imposto a Restituir' : 'Imposto a Pagar'}
                    </p>
                    <p className={cn(
                        "text-4xl font-bold tracking-tight",
                        chosenResult.type === 'REFUND' ? "text-emerald-400" : "text-amber-400"
                    )}>
                        {formatBRL(chosenResult.amount)}
                    </p>
                </div>
            </div>

            {/* Comparison Details */}
            <div className="flex-1 p-6 space-y-6 overflow-y-auto">
                <div>
                    <h4 className="text-sm font-medium text-slate-400 mb-3 uppercase tracking-wider">Comparativo</h4>
                    <div className="space-y-3">
                        <ComparisonRow
                            label="Por Deduções Legais"
                            result={completeResult as unknown as FinalResult}
                            isBest={optimalModel === 'COMPLETE'}
                            fmt={formatBRL}
                        />
                        <ComparisonRow
                            label="Por Desconto Simplificado"
                            result={simplifiedResult as unknown as FinalResult}
                            isBest={optimalModel === 'SIMPLIFIED'}
                            fmt={formatBRL}
                        />
                    </div>
                </div>

                <div className="pt-4 border-t border-slate-700 space-y-2 text-sm text-slate-300">
                    <div className="flex justify-between">
                        <span>Rendimentos Tributáveis</span>
                        <span className="font-mono">{formatBRL(taxResult.steps.step1_gross)}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                        <span>Deduções</span>
                        <span className="font-mono">-{formatBRL(taxResult.steps.step2_deductions)}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                        <span>Imposto Retido (IRRF)</span>
                        <span className="font-mono">{formatBRL(taxResult.steps.step6_withheld)}</span>
                    </div>
                </div>
            </div>

            {/* Status Footer */}
            <div className="bg-slate-900/50 p-4 border-t border-slate-700 text-xs text-slate-400 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    {isSaving ? (
                        <><div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" /> Salvando...</>
                    ) : (
                        <><Save size={14} className="opacity-50" /> Salvo {lastSaved?.toLocaleTimeString() || 'agora'}</>
                    )}
                </div>
                <button
                    type="button"
                    onClick={async () => {
                        const { PDFGenerator } = await import('../../infrastructure/pdf/pdfGenerator')
                        try {
                            const blob = await PDFGenerator.generateDeclarationAsync(activeDeclaration!, taxResult)
                            const url = URL.createObjectURL(blob)
                            const a = document.createElement('a')
                            a.href = url
                            a.download = `IRPF_V4_${activeDeclaration?.taxpayer?.cpf || 'RASCUNHO'}.pdf`
                            document.body.appendChild(a)
                            a.click()
                            document.body.removeChild(a)
                            URL.revokeObjectURL(url)
                        } catch (err: any) {
                            alert('Erro ao gerar PDF: ' + err.message)
                        }
                    }}
                    className="text-blue-400 font-medium hover:text-blue-300 transition-colors"
                >
                    Baixar PDF
                </button>
            </div>

        </div>
    )
}

function ComparisonRow({ label, result, isBest, fmt }: { label: string, result: FinalResult, isBest: boolean, fmt: any }) {
    return (
        <div className={cn(
            "p-3 rounded-lg border",
            isBest ? "bg-slate-700/50 border-blue-500/50" : "bg-slate-800/50 border-slate-700"
        )}>
            <div className="text-xs text-slate-400 mb-1">{label}</div>
            <div className="flex justify-between items-end">
                <span className={cn(
                    "font-semibold",
                    result.type === 'REFUND' ? "text-emerald-400" : "text-amber-400",
                    !isBest && "opacity-75"
                )}>
                    {fmt(result.amount)}
                </span>
                <span className="text-[10px] uppercase font-bold text-slate-500">
                    {result.type === 'REFUND' ? 'A RESTITUIR' : 'A PAGAR'}
                </span>
            </div>
        </div>
    )
}
