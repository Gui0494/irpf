import React from 'react'
import { Link } from 'react-router-dom'

export function ForgotPasswordPage() {
    return (
        <div className="w-full">
            <div className="text-center mb-8">
                <h1 className="text-2xl font-bold">Recuperar Senha</h1>
                <p className="text-slate-500 font-medium mt-2">Enviaremos instruções para o seu e-mail.</p>
            </div>

            <form className="space-y-4">
                <div>
                    <label className="block text-sm font-medium mb-1">E-mail</label>
                    <input
                        type="email"
                        className="w-full rounded-md border p-2 focus:ring-1 focus:ring-blue-600 bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                        placeholder="contato@exemplo.com.br"
                    />
                </div>

                <button
                    type="button"
                    onClick={(e) => {
                        e.preventDefault()
                        alert('Funcionalidade de e-mail não disponível no ambiente de teste.')
                    }}
                    className="w-full bg-blue-600 text-white font-semibold rounded-md p-2 mt-4 hover:bg-blue-700 transition-colors"
                >
                    Enviar Instruções
                </button>
            </form>

            <div className="mt-6 text-center text-sm">
                Lembrou da senha? <Link to="/login" className="text-blue-600 font-medium hover:underline">Fazer login</Link>
            </div>
        </div>
    )
}
