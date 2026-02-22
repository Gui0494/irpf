import React, { useState } from 'react'
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '../../infrastructure/auth/AuthContext'
import {
    LayoutDashboard,
    FilePlus2,
    Calculator,
    TrendingUp,
    BookOpen,
    ClipboardCheck,
    Users,
    Shield,
    LogOut,
    ChevronLeft,
    ChevronRight,
    Menu,
    X,
    Lock,
    Bell,
    Moon,
    Sun,
    Settings,
    User,
} from 'lucide-react'

const navItems = [
    { label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
    { label: 'Simulador IR', icon: Calculator, href: '/tools/simulator' },
    { label: 'Ganhos de Capital', icon: TrendingUp, href: '/tools/capital-gains' },
    { label: 'Carne-Leao', icon: BookOpen, href: '/tools/carnet-leao' },
    { label: 'Obrigatoriedade', icon: ClipboardCheck, href: '/tools/obligatoriness' },
]

const accountantItems = [
    { label: 'Clientes', icon: Users, href: '/accountant/clients' },
]

export function AppLayout() {
    const { user, logout } = useAuth()
    const location = useLocation()
    const navigate = useNavigate()
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
    const [darkMode, setDarkMode] = useState(() => document.documentElement.classList.contains('dark'))
    const [profileMenuOpen, setProfileMenuOpen] = useState(false)

    const toggleDarkMode = () => {
        const newMode = !darkMode
        setDarkMode(newMode)
        document.documentElement.classList.toggle('dark', newMode)
        localStorage.setItem('theme', newMode ? 'dark' : 'light')
    }

    const handleLogout = async () => {
        await logout()
        navigate('/login')
    }

    const isActive = (href: string) => location.pathname === href

    const userInitials = user?.name
        ? user.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
        : '?'

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex">
            {/* Sidebar - Desktop */}
            <aside
                className={`hidden md:flex flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-all duration-300 sticky top-0 h-screen ${
                    sidebarCollapsed ? 'w-[72px]' : 'w-64'
                }`}
            >
                {/* Logo */}
                <div className="p-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
                    <Link to="/dashboard" className="flex items-center gap-2.5 overflow-hidden">
                        <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center flex-shrink-0">
                            <Shield className="w-4 h-4 text-emerald-400" />
                        </div>
                        {!sidebarCollapsed && (
                            <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
                                Declara<span className="text-blue-600 dark:text-blue-400">AI</span>
                            </span>
                        )}
                    </Link>
                    <button
                        onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                        className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 transition-colors"
                    >
                        {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
                    {!sidebarCollapsed && (
                        <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest px-3 mb-2">
                            Principal
                        </div>
                    )}
                    {navItems.map((item) => (
                        <Link
                            key={item.label}
                            to={item.href}
                            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 group ${
                                isActive(item.href)
                                    ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400'
                                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200'
                            } ${sidebarCollapsed ? 'justify-center' : ''}`}
                            title={sidebarCollapsed ? item.label : undefined}
                        >
                            <item.icon className={`w-[18px] h-[18px] flex-shrink-0 ${
                                isActive(item.href) ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300'
                            }`} />
                            {!sidebarCollapsed && <span>{item.label}</span>}
                        </Link>
                    ))}

                    {(user?.role === 'ACCOUNTANT' || user?.role === 'ADMIN') && (
                        <>
                            {!sidebarCollapsed && (
                                <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest px-3 mt-6 mb-2">
                                    Contador
                                </div>
                            )}
                            {accountantItems.map((item) => (
                                <Link
                                    key={item.label}
                                    to={item.href}
                                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 group ${
                                        isActive(item.href)
                                            ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400'
                                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                                    } ${sidebarCollapsed ? 'justify-center' : ''}`}
                                    title={sidebarCollapsed ? item.label : undefined}
                                >
                                    <item.icon className="w-[18px] h-[18px] flex-shrink-0 text-slate-400" />
                                    {!sidebarCollapsed && <span>{item.label}</span>}
                                </Link>
                            ))}
                        </>
                    )}
                </nav>

                {/* Security badge */}
                {!sidebarCollapsed && (
                    <div className="p-3">
                        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-800/20">
                            <div className="flex items-center gap-2 mb-1">
                                <Lock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Ambiente Seguro</span>
                            </div>
                            <p className="text-[10px] text-emerald-600/70 dark:text-emerald-400/60 leading-relaxed">
                                Dados criptografados com AES-256. Conformidade LGPD.
                            </p>
                        </div>
                    </div>
                )}

                {/* Logout */}
                <div className="border-t border-slate-100 dark:border-slate-800 p-3">
                    <button
                        onClick={handleLogout}
                        className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 transition-all duration-200 w-full ${
                            sidebarCollapsed ? 'justify-center' : ''
                        }`}
                        title={sidebarCollapsed ? 'Sair' : undefined}
                    >
                        <LogOut className="w-[18px] h-[18px] flex-shrink-0" />
                        {!sidebarCollapsed && <span>Sair</span>}
                    </button>
                </div>
            </aside>

            {/* Mobile Sidebar Overlay */}
            {mobileMenuOpen && (
                <div
                    className="md:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
                    onClick={() => setMobileMenuOpen(false)}
                />
            )}

            {/* Mobile Sidebar */}
            <aside
                className={`md:hidden fixed inset-y-0 left-0 z-50 w-72 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transform transition-transform duration-300 ${
                    mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <div className="p-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
                    <Link to="/dashboard" className="flex items-center gap-2.5" onClick={() => setMobileMenuOpen(false)}>
                        <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                            <Shield className="w-4 h-4 text-emerald-400" />
                        </div>
                        <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-white">
                            Declara<span className="text-blue-600 dark:text-blue-400">AI</span>
                        </span>
                    </Link>
                    <button
                        onClick={() => setMobileMenuOpen(false)}
                        className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                        <X className="w-5 h-5 text-slate-500" />
                    </button>
                </div>
                <nav className="p-3 space-y-1">
                    {navItems.map((item) => (
                        <Link
                            key={item.label}
                            to={item.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                                isActive(item.href)
                                    ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400'
                                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                            }`}
                        >
                            <item.icon className="w-[18px] h-[18px]" />
                            <span>{item.label}</span>
                        </Link>
                    ))}
                </nav>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-h-screen">
                {/* Top Header */}
                <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80">
                    <div className="flex items-center justify-between px-4 md:px-6 h-14">
                        {/* Left: Mobile menu */}
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setMobileMenuOpen(true)}
                                className="md:hidden p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
                            >
                                <Menu className="w-5 h-5" />
                            </button>
                            <div className="hidden md:flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                                <span className="font-medium text-slate-900 dark:text-white">
                                    {navItems.find(i => isActive(i.href))?.label || 'DeclaraAI'}
                                </span>
                            </div>
                        </div>

                        {/* Right: Actions */}
                        <div className="flex items-center gap-2">
                            <button
                                onClick={toggleDarkMode}
                                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
                                title={darkMode ? 'Modo claro' : 'Modo escuro'}
                            >
                                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                            </button>

                            <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors relative">
                                <Bell className="w-4 h-4" />
                            </button>

                            <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-1" />

                            {/* User menu */}
                            <div className="relative">
                                <button
                                    onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                                    className="flex items-center gap-2.5 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                >
                                    <div className="w-7 h-7 rounded-full gradient-primary-light flex items-center justify-center text-white text-xs font-bold">
                                        {userInitials}
                                    </div>
                                    <div className="hidden sm:block text-left">
                                        <p className="text-xs font-semibold text-slate-900 dark:text-white leading-none">
                                            {user?.name}
                                        </p>
                                        <p className="text-[10px] text-slate-400 leading-none mt-0.5">
                                            {user?.email}
                                        </p>
                                    </div>
                                </button>

                                {profileMenuOpen && (
                                    <>
                                        <div
                                            className="fixed inset-0 z-40"
                                            onClick={() => setProfileMenuOpen(false)}
                                        />
                                        <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-elevated z-50 animate-scale-in overflow-hidden">
                                            <div className="p-3 border-b border-slate-100 dark:border-slate-800">
                                                <p className="text-sm font-semibold text-slate-900 dark:text-white">{user?.name}</p>
                                                <p className="text-xs text-slate-500 mt-0.5">{user?.email}</p>
                                            </div>
                                            <div className="p-1.5">
                                                <button className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                                                    <User className="w-4 h-4" />
                                                    Meu Perfil
                                                </button>
                                                <button className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                                                    <Settings className="w-4 h-4" />
                                                    Configuracoes
                                                </button>
                                                <button className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                                                    <Shield className="w-4 h-4" />
                                                    Seguranca
                                                </button>
                                            </div>
                                            <div className="p-1.5 border-t border-slate-100 dark:border-slate-800">
                                                <button
                                                    onClick={handleLogout}
                                                    className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors"
                                                >
                                                    <LogOut className="w-4 h-4" />
                                                    Sair da conta
                                                </button>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 p-4 md:p-6 lg:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}
