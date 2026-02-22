import React from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { incomePJSchema } from 'fiscal-core'
import { z } from 'zod'
import { useDeclarationStore } from '../../infrastructure/storage/declarationStore'
import { validateCNPJ, formatCNPJ } from 'fiscal-core'
import { Trash2, Plus, Building2 } from 'lucide-react'

const fichaSchema = z.object({
    items: z.array(incomePJSchema)
})

type FormValues = z.infer<typeof fichaSchema>

export function Ficha03RendimentosPJ() {
    const { activeDeclaration, updateSection } = useDeclarationStore()
    const data = activeDeclaration?.incomePJ || []

    const { register, control, watch, setValue, formState: { errors } } = useForm<FormValues>({
        resolver: zodResolver(fichaSchema),
        defaultValues: { items: data.length > 0 ? data as any[] : [] },
        mode: 'onBlur'
    })

    const { fields, append, remove } = useFieldArray({ control, name: 'items' })

    React.useEffect(() => {
        const subscription = watch((value) => {
            const parsed = fichaSchema.safeParse(value)
            if (parsed.success) updateSection('incomePJ', parsed.data.items)
        })
        return () => subscription.unsubscribe()
    }, [watch, updateSection])

    return (
        <div className="max-w-5xl space-y-8 pb-12">
            <div className="flex justify-between items-start">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
                        <Building2 className="text-blue-600" /> Rendimentos Tributáveis de PJ
                    </h2>
                    <p className="text-slate-500 mt-1">Informe salários, pró-labore e outros rendimentos recebidos de fontes pagadoras PJ.</p>
                </div>
                <button
                    type="button"
                    onClick={() => append({ sourceName: '', sourceCnpj: '', value: '0', format: 'PF', inssPrefix: '0', irrfPrefix: '0' } as any)}
                    className="flex items-center gap-2 bg-blue-100 text-blue-700 font-medium px-4 py-2 rounded-md hover:bg-blue-200"
                >
                    <Plus size={18} /> Nova Fonte Pagadora
                </button>
            </div>

            {fields.length === 0 ? (
                <div className="text-center py-16 border-2 border-dashed rounded-xl text-slate-500">
                    Nenhum rendimento PJ cadastrado. Adicione sua fonte pagadora, como empresas onde trabalhou.
                </div>
            ) : (
                <div className="space-y-8">
                    {fields.map((field, index) => (
                        <div key={field.id} className="relative p-6 border rounded-xl bg-white shadow-sm ring-1 ring-slate-900/5 group hover:border-blue-300">
                            <button
                                type="button"
                                onClick={() => remove(index)}
                                className="absolute top-4 right-4 text-slate-400 hover:text-red-500 p-2"
                                title="Remover fonte pagadora"
                            >
                                <Trash2 size={18} />
                            </button>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mr-10">
                                <div className="space-y-1">
                                    <label className="text-sm font-medium">Nome da Fonte Pagadora</label>
                                    <input
                                        {...register(`items.${index}.sourceName` as const)}
                                        className="w-full p-2 border rounded-md focus:ring-1 focus:ring-blue-500"
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className="text-sm font-medium">CNPJ</label>
                                    <input
                                        {...register(`items.${index}.sourceCnpj` as const, {
                                            onChange: e => setValue(`items.${index}.sourceCnpj`, formatCNPJ(e.target.value))
                                        })}
                                        className="w-full p-2 border rounded-md focus:ring-1 focus:ring-blue-500 font-mono text-lg"
                                        maxLength={18}
                                    />
                                </div>

                                <div className="col-span-1 md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-6 bg-slate-50 p-4 rounded-lg mt-2">
                                    <div className="space-y-1">
                                        <label className="text-sm font-medium text-slate-700">Rend. Tributáveis</label>
                                        <input
                                            {...register(`items.${index}.value` as const)}
                                            className="w-full p-2 border rounded-md font-mono text-lg"
                                            placeholder="0.00"
                                        />
                                        <span className="text-xs text-slate-500">Valores em Reais</span>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-sm font-medium text-slate-700">Contribuição Prev. (INSS)</label>
                                        <input
                                            {...register(`items.${index}.inss` as const)}
                                            className="w-full p-2 border rounded-md font-mono text-lg"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-sm font-medium text-slate-700">Imposto Retido (IRRF)</label>
                                        <input
                                            {...register(`items.${index}.irrf` as const)}
                                            className="w-full p-2 border rounded-md font-mono text-lg"
                                            placeholder="0.00"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
