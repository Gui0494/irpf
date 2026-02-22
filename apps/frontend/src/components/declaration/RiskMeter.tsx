import React from 'react'
import { AlertTriangle, ShieldCheck, ShieldAlert } from 'lucide-react'
import { cn } from '../../lib/utils'

interface RiskMeterProps {
    level: 'BAIXO' | 'MEDIO' | 'ALTO'
    score: number
    flags: string[]
}

export function RiskMeter({ level, score, flags }: RiskMeterProps) {
    return (
        <div className={cn(
            "border rounded-xl p-4 transition-colors",
            level === 'BAIXO' ? "bg-emerald-50 border-emerald-200 dark:bg-emerald-900/10 dark:border-emerald-800" :
                level === 'MEDIO' ? "bg-amber-50 border-amber-200 dark:bg-amber-900/10 dark:border-amber-800" :
                    "bg-red-50 border-red-200 dark:bg-red-900/10 dark:border-red-800"
        )}>
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 font-semibold">
                    {level === 'BAIXO' ? <ShieldCheck className="text-emerald-500" /> :
                        level === 'MEDIO' ? <AlertTriangle className="text-amber-500" /> :
                            <ShieldAlert className="text-red-500" />}
                    <span className={
                        level === 'BAIXO' ? "text-emerald-700 dark:text-emerald-400" :
                            level === 'MEDIO' ? "text-amber-700 dark:text-amber-400" :
                                "text-red-700 dark:text-red-400"
                    }>Malha Fina Indicador: {level}</span>
                </div>
                <div className="text-2xl font-black opacity-30">{score}/100</div>
            </div>

            {flags.length === 0 ? (
                <p className="text-sm text-emerald-600 dark:text-emerald-500">
                    Nenhuma inconsistência matemática severa detectada pelas regras fiscais no momento.
                </p>
            ) : (
                <ul className="text-sm space-y-1 mt-2">
                    {flags.map((flag, idx) => (
                        <li key={idx} className="flex gap-2 items-start text-slate-700 dark:text-slate-300">
                            <span className="text-red-500 translate-y-0.5">•</span>
                            <span>{flag}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}
