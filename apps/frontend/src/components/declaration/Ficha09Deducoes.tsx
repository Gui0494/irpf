import React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { deductionSchema } from 'fiscal-core'
import { z } from 'zod'
import { useDeclarationStore } from '../../infrastructure/storage/declarationStore'
import { FileHeart } from 'lucide-react'

type FormValues = z.infer<typeof deductionSchema>

export function Ficha09Deducoes() {
    const { activeDeclaration, updateSection } = useDeclarationStore()
    const data = activeDeclaration?.deductions || {}

    const { register, watch, formState: { errors } } = useForm<FormValues>({
        resolver: zodResolver(deductionSchema),
        defaultValues: {
            health: data.health || '0',
            education: data.education || '0',
            alimony: data.alimony || '0',
            pgbl: data.pgbl || '0',
            livroCaixa: data.livroCaixa || '0'
        },
        mode: 'onBlur'
    })

    React.useEffect(() => {
        const subscription = watch((value) => {
            const parsed = deductionSchema.safeParse(value)
            if (parsed.success) {
                updateSection('deductions', parsed.data)
            }
        })
        return () => subscription.unsubscribe()
    }, [watch, updateSection])

    return (
        <div className="max-w-4xl space-y-8 pb-12">
            <div className="flex justify-between items-start">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
                        <FileHeart className="text-blue-600" /> Pagamentos Efetuados (Deduções)
                    </h2>
                    <p className="text-slate-500 mt-1">Informe despesas com saúde, educação, pensão alimentícia e previdência privada (PGBL).</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 dark:bg-slate-800/20 p-6 rounded-xl border">
                <div className="space-y-1">
                    <label className="text-sm font-medium">Despesas Médicas (Saúde)</label>
                    <div className="relative">
                        <span className="absolute left-3 top-2.5 text-slate-500">R$</span>
                        <input
                            {...register('health')}
                            className="w-full pl-10 p-2 border rounded-md focus:ring-1 focus:ring-blue-500 font-mono text-lg"
                            placeholder="0,00"
                        />
                    </div>
                    {errors.health && <p className="text-xs text-red-500">{errors.health.message as string}</p>}
                    <p className="text-xs text-slate-500 mt-1">Sem limite de dedução.</p>
                </div>

                <div className="space-y-1">
                    <label className="text-sm font-medium">Instrução (Educação)</label>
                    <div className="relative">
                        <span className="absolute left-3 top-2.5 text-slate-500">R$</span>
                        <input
                            {...register('education')}
                            className="w-full pl-10 p-2 border rounded-md focus:ring-1 focus:ring-blue-500 font-mono text-lg"
                            placeholder="0,00"
                        />
                    </div>
                    {errors.education && <p className="text-xs text-red-500">{errors.education.message as string}</p>}
                    <p className="text-xs text-slate-500 mt-1">Limite V4: R$ 3.561,50 por pessoa.</p>
                </div>

                <div className="space-y-1">
                    <label className="text-sm font-medium">Pensão Alimentícia (Decisão Judicial)</label>
                    <div className="relative">
                        <span className="absolute left-3 top-2.5 text-slate-500">R$</span>
                        <input
                            {...register('alimony')}
                            className="w-full pl-10 p-2 border rounded-md focus:ring-1 focus:ring-blue-500 font-mono text-lg"
                            placeholder="0,00"
                        />
                    </div>
                </div>

                <div className="space-y-1">
                    <label className="text-sm font-medium">Previdência Privada (PGBL)</label>
                    <div className="relative">
                        <span className="absolute left-3 top-2.5 text-slate-500">R$</span>
                        <input
                            {...register('pgbl')}
                            className="w-full pl-10 p-2 border rounded-md focus:ring-1 focus:ring-blue-500 font-mono text-lg"
                            placeholder="0,00"
                        />
                    </div>
                    <p className="text-xs text-slate-500 mt-1">Limitado a 12% dos rendimentos tributáveis (V4).</p>
                </div>
            </div>
        </div>
    )
}
