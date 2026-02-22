import React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { taxpayerSchema } from 'fiscal-core'
import { z } from 'zod'
import { useDeclarationStore } from '../../infrastructure/storage/declarationStore'
import { validateCPF, formatCPF } from 'fiscal-core'

type FormValues = z.infer<typeof taxpayerSchema>

export function Ficha01Identificacao() {
    const { activeDeclaration, updateSection } = useDeclarationStore()
    const data = activeDeclaration?.taxpayer || {} as Partial<FormValues>

    const { register, watch, setValue, formState: { errors } } = useForm<FormValues>({
        resolver: zodResolver(taxpayerSchema),
        defaultValues: {
            name: data.name || '',
            cpf: data.cpf || '',
            birthDate: data.birthDate || '',
            voterTitle: data.voterTitle || '',
            hasSpouse: data.hasSpouse || false,
            spouseCpf: data.spouseCpf || '',
            address: data.address || {
                street: '', number: '', neighborhood: '', city: '', state: 'SP', zip: ''
            },
            occupation: data.occupation || 'EMPREGADO_CADASTRADO',
            natureOfOccupation: data.natureOfOccupation || ''
        },
        mode: 'onBlur'
    })

    // Watch for auto-saving / synching with Zustand
    React.useEffect(() => {
        const subscription = watch((value) => {
            // Validate before syncing
            const parsed = taxpayerSchema.safeParse(value)
            if (parsed.success) {
                updateSection('taxpayer', parsed.data)
            }
        })
        return () => subscription.unsubscribe()
    }, [watch, updateSection])

    const hasSpouse = watch('hasSpouse')

    return (
        <div className="max-w-4xl space-y-8 pb-12">
            <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Identificação do Contribuinte</h2>
                <p className="text-slate-500 mt-1 mb-6">Preencha os dados pessoais básicos para iniciar a declaração.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                    <label className="text-sm font-medium">Nome Completo</label>
                    <input
                        {...register('name')}
                        className="w-full p-2 border rounded-md focus:ring-1 focus:ring-blue-500"
                    />
                    {errors.name && <p className="text-xs text-red-500">{errors.name.message as string}</p>}
                </div>

                <div className="space-y-1">
                    <label className="text-sm font-medium">CPF</label>
                    <input
                        {...register('cpf', { onChange: e => setValue('cpf', formatCPF(e.target.value)) })}
                        className="w-full p-2 border rounded-md focus:ring-1 focus:ring-blue-500 font-mono"
                        maxLength={14}
                    />
                    {errors.cpf && <p className="text-xs text-red-500">{errors.cpf.message as string}</p>}
                </div>

                <div className="space-y-1">
                    <label className="text-sm font-medium">Data de Nascimento</label>
                    <input
                        type="date"
                        {...register('birthDate')}
                        className="w-full p-2 border rounded-md flex-1"
                    />
                    {errors.birthDate && <p className="text-xs text-red-500">{errors.birthDate.message as string}</p>}
                </div>

                <div className="space-y-1">
                    <label className="text-sm font-medium">Título Eleitoral (Opcional)</label>
                    <input
                        {...register('voterTitle')}
                        className="w-full p-2 border rounded-md font-mono"
                    />
                </div>
            </div>

            <div className="border-t pt-6 bg-slate-50/50 dark:bg-slate-800/20 p-4 rounded-xl border">
                <label className="flex items-center gap-3">
                    <input
                        type="checkbox"
                        {...register('hasSpouse')}
                        className="w-5 h-5 text-blue-600 rounded"
                    />
                    <span className="font-medium text-slate-800 dark:text-slate-200">Possui cônjuge ou companheiro(a)?</span>
                </label>

                {hasSpouse && (
                    <div className="mt-4 pl-8">
                        <label className="block text-sm font-medium mb-1 text-slate-600">CPF do Cônjuge</label>
                        <input
                            {...register('spouseCpf', { onChange: e => setValue('spouseCpf', formatCPF(e.target.value)) })}
                            className="w-full md:w-64 p-2 border rounded-md font-mono"
                            maxLength={14}
                            placeholder="000.000.000-00"
                        />
                        {errors.spouseCpf && <p className="text-xs text-red-500 mt-1">{errors.spouseCpf.message as string}</p>}
                    </div>
                )}
            </div>

            {/* Address Block Simplified */}
            <h3 className="text-lg font-semibold pt-4">Endereço Residencial</h3>
            <div className="grid grid-cols-6 gap-4">
                <div className="col-span-2 space-y-1">
                    <label className="text-xs font-medium uppercase text-slate-500">CEP</label>
                    <input {...register('address.zip')} className="w-full p-2 border rounded-md font-mono" />
                </div>
                <div className="col-span-4 space-y-1">
                    <label className="text-xs font-medium uppercase text-slate-500">Logradouro</label>
                    <input {...register('address.street')} className="w-full p-2 border rounded-md" />
                </div>
                {/* ... other address fields ... */}
                <div className="col-span-1 space-y-1">
                    <label className="text-xs font-medium uppercase text-slate-500">Estado</label>
                    <input {...register('address.state')} className="w-full p-2 border rounded-md" />
                </div>
            </div>
        </div>
    )
}
