import React from 'react'

export function AdminUsersPage() {
    return (
        <div className="p-8 space-y-4">
            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Painel Administrativo</h1>
            <p className="text-slate-600 dark:text-slate-400">
                Gerenciamento global de usuários e logs de auditoria (Acesso restrito ADMIN).
            </p>
            <div className="p-12 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl text-center mt-8 text-red-500">
                <span>Em construção. Requer endpoint RBAC para listagem segura.</span>
            </div>
        </div>
    )
}
