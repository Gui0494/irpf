import React from 'react'
import { NavLink } from 'react-router-dom'
import { cn } from '../../lib/utils'
import { CheckCircle2, ChevronRight } from 'lucide-react'

const steps = [
    { id: 'identificacao', label: '1. Identificação' },
    { id: 'dependentes', label: '2. Dependentes' },
    { id: 'rendimentos-pj', label: '3. Rendimentos PJ' },
    { id: 'rendimentos-pf', label: '4. Rendimentos PF' },
    { id: 'isentos', label: '5. Isentos / NT' },
    { id: 'exclusiva', label: '6. Trib. Exclusiva' },
    { id: 'renda-variavel', label: '7. Renda Variável' },
    { id: 'atividade-rural', label: '8. Atividade Rural' },
    { id: 'deducoes', label: '9. Deduções' },
    { id: 'bens-direitos', label: '10. Bens e Direitos' },
    { id: 'dividas-onus', label: '11. Dívidas' },
    { id: 'doacoes', label: '12. Doações' },
    { id: 'exterior', label: '13. Offshores' }
]

export function StepperNav() {
    return (
        <div className="border-b bg-slate-50/50 dark:bg-slate-800/20 overflow-x-auto whitespace-nowrap p-3 flex gap-2">
            {steps.map((step, index) => (
                <NavLink
                    key={step.id}
                    to={step.id}
                    className={({ isActive }) => cn(
                        "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors border select-none",
                        isActive
                            ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                            : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700"
                    )}
                >
                    {({ isActive }) => (
                        <>
                            <span>{step.label}</span>
                            {/* If step valid/complete show checkmark -> Needs store valid tracking */}
                            {isActive && <ChevronRight size={16} className="opacity-70" />}
                        </>
                    )}
                </NavLink>
            ))}
        </div>
    )
}
