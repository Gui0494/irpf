import React from 'react'
import { Outlet, Link } from 'react-router-dom'
import { Shield, Lock, FileCheck, Zap, ChevronRight } from 'lucide-react'

const features = [
    {
        icon: FileCheck,
        title: 'Calculos Precisos',
        description: 'Motor fiscal com 10 etapas e precisao decimal usando Decimal.js',
    },
    {
        icon: Zap,
        title: 'Otimizacao Inteligente',
        description: 'Selecao automatica entre modelo completo e simplificado',
    },
    {
        icon: Shield,
        title: 'Analise de Risco',
        description: '12 regras para deteccao preventiva de malha fina',
    },
    {
        icon: Lock,
        title: 'Seguranca Total',
        description: 'Criptografia AES-256, JWT com refresh e protecao OWASP',
    },
]

export function AuthLayout() {
    return (
        <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950">
            {/* Left Panel - Branding */}
            <div className="hidden lg:flex lg:w-[52%] gradient-primary relative overflow-hidden">
                {/* Background decoration */}
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-20 left-10 w-72 h-72 rounded-full bg-blue-400 blur-3xl" />
                    <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full bg-emerald-400 blur-3xl" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-violet-400 blur-3xl" />
                </div>

                {/* Grid pattern overlay */}
                <div className="absolute inset-0 opacity-[0.03]" style={{
                    backgroundImage: 'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)',
                    backgroundSize: '64px 64px'
                }} />

                <div className="relative z-10 flex flex-col justify-between p-12 w-full">
                    {/* Logo */}
                    <div>
                        <Link to="/" className="inline-flex items-center gap-3 group">
                            <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center">
                                <Shield className="w-5 h-5 text-emerald-400" />
                            </div>
                            <span className="text-2xl font-bold text-white tracking-tight">
                                Declara<span className="text-emerald-400">AI</span>
                            </span>
                        </Link>
                    </div>

                    {/* Main content */}
                    <div className="space-y-8 stagger-children">
                        <div className="space-y-4">
                            <h1 className="text-4xl xl:text-5xl font-bold text-white leading-tight">
                                Sua declaracao de IR,{' '}
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
                                    sem complicacao.
                                </span>
                            </h1>
                            <p className="text-blue-200 text-lg max-w-md leading-relaxed">
                                Sistema profissional para calculo, otimizacao e geracao de declaracoes de Imposto de Renda com seguranca de nivel bancario.
                            </p>
                        </div>

                        {/* Feature cards */}
                        <div className="grid grid-cols-2 gap-3">
                            {features.map((feature) => (
                                <div
                                    key={feature.title}
                                    className="group p-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-all duration-300"
                                >
                                    <feature.icon className="w-5 h-5 text-emerald-400 mb-2" />
                                    <h3 className="text-white font-semibold text-sm mb-1">{feature.title}</h3>
                                    <p className="text-blue-300 text-xs leading-relaxed">{feature.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Bottom - Security & Trust */}
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2 text-blue-300 text-xs">
                            <Shield className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Dados criptografados</span>
                        </div>
                        <div className="flex items-center gap-2 text-blue-300 text-xs">
                            <Lock className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Conformidade LGPD</span>
                        </div>
                        <div className="flex items-center gap-2 text-blue-300 text-xs">
                            <FileCheck className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Tabelas 2024 atualizadas</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Panel - Form */}
            <div className="flex-1 flex items-center justify-center p-6 sm:p-8 lg:p-12 relative">
                {/* Subtle mesh gradient background */}
                <div className="absolute inset-0 gradient-mesh opacity-50" />

                <div className="relative z-10 w-full max-w-[440px]">
                    {/* Mobile logo */}
                    <div className="lg:hidden text-center mb-8">
                        <Link to="/" className="inline-flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-blue-900 flex items-center justify-center">
                                <Shield className="w-5 h-5 text-emerald-400" />
                            </div>
                            <span className="text-2xl font-bold tracking-tight">
                                Declara<span className="text-emerald-500">AI</span>
                            </span>
                        </Link>
                    </div>

                    {/* Form card */}
                    <div className="glass-strong rounded-2xl border border-slate-200/80 dark:border-slate-700/50 shadow-elevated p-8 animate-scale-in">
                        <Outlet />
                    </div>

                    {/* Security badge below form */}
                    <div className="mt-6 flex justify-center">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/30">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse-soft" />
                            <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                                Conexao segura e criptografada
                            </span>
                            <Lock className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
