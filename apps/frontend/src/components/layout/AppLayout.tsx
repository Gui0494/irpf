import React from 'react'
import { Outlet } from 'react-router-dom'
import { useAuth } from '../../infrastructure/auth/AuthContext'

export function AppLayout() {
    const { user, logout } = useAuth()

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
            <header className="bg-white dark:bg-slate-900 border-b px-6 py-3 flex justify-between items-center sticky top-0 z-50">
                <div className="font-bold text-xl text-blue-900 dark:text-blue-400">IRPF Pro</div>

                <div className="flex items-center gap-4">
                    <span className="text-sm font-medium">{user?.name}</span>
                    <button
                        onClick={logout}
                        className="text-sm text-red-600 hover:text-red-700 hover:underline"
                    >
                        Sair
                    </button>
                </div>
            </header>

            <div className="flex flex-1">
                {/* Sidebar would go here */}
                <aside className="w-64 border-r bg-white dark:bg-slate-900 p-4 hidden md:block">
                    <nav className="space-y-1">
                        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Menu</div>
                        <a href="/dashboard" className="block px-3 py-2 rounded-md bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 font-medium">Dashboard</a>
                        <a href="#" className="block px-3 py-2 rounded-md text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">Nova Declaração</a>
                        <a href="#" className="block px-3 py-2 rounded-md text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">Clientes</a>
                    </nav>
                </aside>

                {/* Main Content */}
                <main className="flex-1 p-6 relative">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}
