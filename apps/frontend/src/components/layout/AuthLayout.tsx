import React from 'react'
import { Outlet, Link } from 'react-router-dom'

export function AuthLayout() {
    return (
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-slate-50 dark:bg-slate-950">
            <div className="flex flex-col justify-center items-center p-8 bg-blue-900 text-white">
                <div className="max-w-md space-y-6">
                    <Link to="/" className="text-3xl font-bold tracking-tighter">
                        IRPF Pro Generator V4
                    </Link>
                    <p className="text-blue-100 text-lg">
                        Sistema profissional para cálculo, otimização e geração de declarações de Imposto de Renda.
                    </p>
                    <div className="bg-blue-800/50 p-4 rounded-lg border border-blue-700">
                        <h3 className="font-semibold mb-2">Novidades da V4:</h3>
                        <ul className="list-disc list-inside text-sm space-y-1 text-blue-200">
                            <li>Tabelas 2024 Atualizadas (IN RFB 2.255/2025)</li>
                            <li>Revisão de Motor de Risco com 12 Regras</li>
                            <li>Otimização Inteligente Completa vs Simplificada</li>
                        </ul>
                    </div>
                </div>
            </div>

            <div className="flex items-center justify-center p-8">
                <div className="w-full max-w-md shadow-xl bg-white dark:bg-slate-900 p-8 rounded-xl border">
                    <Outlet />
                </div>
            </div>
        </div>
    )
}
