import React from 'react'
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom'
import { AuthProvider } from './infrastructure/auth/AuthContext'
import App from './App'

// Layouts
import { AuthLayout } from './components/layout/AuthLayout'
import { AppLayout } from './components/layout/AppLayout'
import { ProtectedRoute } from './components/layout/ProtectedRoute'

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage'
import { RegisterPage } from './pages/auth/RegisterPage'
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage'

// App Pages
import { DashboardPage } from './pages/dashboard/DashboardPage'
import { DeclarationPage } from './pages/declaration/DeclarationPage'

// Declaration Fichas
import { Ficha01Identificacao } from './components/declaration/Ficha01Identificacao'
import { Ficha02Dependentes } from './components/declaration/Ficha02Dependentes'
import { Ficha03RendimentosPJ } from './components/declaration/Ficha03RendimentosPJ'
import { Ficha04RendimentosPF } from './components/declaration/Ficha04RendimentosPF'
import { Ficha05RendimentosIsentos } from './components/declaration/Ficha05RendimentosIsentos'
import { Ficha06FonteExclusiva } from './components/declaration/Ficha06FonteExclusiva'
import { Ficha07RendaVariavel } from './components/declaration/Ficha07RendaVariavel'
import { Ficha08AtividadeRural } from './components/declaration/Ficha08AtividadeRural'
import { Ficha09Deducoes } from './components/declaration/Ficha09Deducoes'
import { Ficha10BensDireitos } from './components/declaration/Ficha10BensDireitos'
import { Ficha11DividasOnus } from './components/declaration/Ficha11DividasOnus'
import { Ficha12DoacoesPartidos } from './components/declaration/Ficha12DoacoesPartidos'
import { Ficha13Exterior } from './components/declaration/Ficha13Exterior'

const router = createBrowserRouter([
    {
        path: '/',
        element: <App />,
        children: [
            {
                // Public Auth Routes
                element: <AuthLayout />,
                children: [
                    { path: 'login', element: <LoginPage /> },
                    { path: 'register', element: <RegisterPage /> },
                    { path: 'forgot-password', element: <ForgotPasswordPage /> },
                ]
            },
            {
                // Protected App Routes
                element: <ProtectedRoute />,
                children: [
                    {
                        element: <AppLayout />,
                        children: [
                            { index: true, element: <Navigate to="/dashboard" replace /> },
                            { path: 'dashboard', element: <DashboardPage /> },
                            {
                                path: 'declarations/:id',
                                element: <DeclarationPage />,
                                children: [
                                    { index: true, element: <Navigate to="identificacao" replace /> },
                                    { path: 'identificacao', element: <Ficha01Identificacao /> },
                                    { path: 'dependentes', element: <Ficha02Dependentes /> },
                                    { path: 'rendimentos-pj', element: <Ficha03RendimentosPJ /> },
                                    { path: 'rendimentos-pf', element: <Ficha04RendimentosPF /> },
                                    { path: 'isentos', element: <Ficha05RendimentosIsentos /> },
                                    { path: 'exclusiva', element: <Ficha06FonteExclusiva /> },
                                    { path: 'renda-variavel', element: <Ficha07RendaVariavel /> },
                                    { path: 'atividade-rural', element: <Ficha08AtividadeRural /> },
                                    { path: 'deducoes', element: <Ficha09Deducoes /> },
                                    { path: 'bens-direitos', element: <Ficha10BensDireitos /> },
                                    { path: 'dividas-onus', element: <Ficha11DividasOnus /> },
                                    { path: 'doacoes', element: <Ficha12DoacoesPartidos /> },
                                    { path: 'exterior', element: <Ficha13Exterior /> }
                                ]
                            }
                        ]
                    }
                ]
            },
            {
                path: '*',
                element: <Navigate to="/login" replace />
            }
        ]
    }
])

export function AppRouter() {
    return (
        <AuthProvider>
            <RouterProvider router={router} />
        </AuthProvider>
    )
}
