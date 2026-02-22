import React from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { dependentSchema } from 'fiscal-core'
import { z } from 'zod'
import { useDeclarationStore } from '../../infrastructure/storage/declarationStore'
import { validateCPF, formatCPF } from 'fiscal-core'
import { Trash2, Plus } from 'lucide-react'

// Array schema wrapper for react-hook-form integration
const dependentesSchema = z.object({
    items: z.array(dependentSchema)
})

type FormValues = z.infer<typeof dependentesSchema>

export function Ficha02Dependentes() {
    const { activeDeclaration, updateSection } = useDeclarationStore()
    const data = activeDeclaration?.dependents || []

    const { register, control, watch, setValue, formState: { errors } } = useForm<FormValues>({
        resolver: zodResolver(dependentesSchema),
        defaultValues: {
            items: data.length > 0 ? data : []
        },
        mode: 'onBlur'
    })

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'items'
    })

    // Watch for auto-saving / synching with Zustand
    React.useEffect(() => {
        const subscription = watch((value) => {
            const parsed = dependentesSchema.safeParse(value)
            if (parsed.success) {
                updateSection('dependents', parsed.data.items)
            }
        })
        return () => subscription.unsubscribe()
    }, [watch, updateSection])

    return (
        <div className="max-w-4xl space-y-8 pb-12">
            <div className="flex justify-between items-start">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Dependentes</h2>
                    <p className="text-slate-500 mt-1">Informe os dependentes legais para garantir a dedução de R$ 2.275,08 por dependente.</p>
                </div>
                <button
                    type="button"
                    onClick={() => append({ name: '', cpf: '', birthDate: '', relationship: 'FILHO', isIncapacitated: false })}
                    className="flex items-center gap-2 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-medium px-4 py-2 rounded-md hover:bg-blue-200 transition-colors"
                >
                    <Plus size={18} /> Add Dependente
                </button>
            </div>

            {fields.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed rounded-xl text-slate-500">
                    Nenhum dependente cadastrado.
                </div>
            ) : (
                <div className="space-y-6">
                    {fields.map((field, index) => (
                        <div key={field.id} className="relative p-6 border rounded-xl bg-slate-50/50 dark:bg-slate-800/20 group hover:border-blue-300 transition-colors">
                            <button
                                onClick={() => remove(index)}
                                className="absolute top-4 right-4 text-slate-400 hover:text-red-500 hover:bg-red-50 p-2 rounded-md"
                                title="Remover dependente"
                            >
                                <Trash2 size={18} />
                            </button>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mr-8">
                                <div className="space-y-1 lg:col-span-2">
                                    <label className="text-sm font-medium">Nome Completo</label>
                                    <input
                                        {...register(`items.${index}.name` as const)}
                                        className="w-full p-2 border rounded-md focus:ring-1 focus:ring-blue-500"
                                    />
                                    {errors?.items?.[index]?.name && <p className="text-xs text-red-500">{errors.items[index]?.name?.message}</p>}
                                </div>

                                <div className="space-y-1">
                                    <label className="text-sm font-medium">Grau de Parentesco</label>
                                    <select
                                        {...register(`items.${index}.relationship` as const)}
                                        className="w-full p-2 border rounded-md bg-white focus:ring-1 focus:ring-blue-500"
                                    >
                                        <option value="CONJUGE">Cônjuge/Companheiro</option>
                                        <option value="FILHO">Filho(a)/Enteado(a)</option>
                                        <option value="PAI_MAE">Pai/Mãe/Avô/Avó</option>
                                        <option value="OUTROS">Outros</option>
                                    </select>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-sm font-medium">CPF</label>
                                    <input
                                        {...register(`items.${index}.cpf` as const, {
                                            onChange: e => setValue(`items.${index}.cpf`, formatCPF(e.target.value))
                                        })}
                                        className="w-full p-2 border rounded-md focus:ring-1 focus:ring-blue-500 font-mono"
                                        maxLength={14}
                                    />
                                    {errors?.items?.[index]?.cpf && <p className="text-xs text-red-500">{errors.items[index]?.cpf?.message}</p>}
                                </div>

                                <div className="space-y-1">
                                    <label className="text-sm font-medium">Data de Nascimento</label>
                                    <input
                                        type="date"
                                        {...register(`items.${index}.birthDate` as const)}
                                        className="w-full p-2 border rounded-md"
                                    />
                                    {errors?.items?.[index]?.birthDate && <p className="text-xs text-red-500">{errors.items[index]?.birthDate?.message}</p>}
                                </div>

                                <div className="space-y-1 flex items-end pb-2">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            {...register(`items.${index}.isIncapacitated` as const)}
                                            className="w-4 h-4 text-blue-600"
                                        />
                                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Incapacitado</span>
                                    </label>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
