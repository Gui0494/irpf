import React, { Component, ErrorInfo, ReactNode } from 'react'

interface Props {
    children?: ReactNode
    fallback?: ReactNode
}

interface State {
    hasError: boolean
    error: Error | null
}

export class FichaErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false,
        error: null
    }

    public static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error }
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error("Ficha Error boundary caught an error:", error, errorInfo)
    }

    public render() {
        if (this.state.hasError) {
            if (this.props.fallback) return this.props.fallback

            return (
                <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-red-800">
                    <h2 className="text-lg font-bold mb-2">Erro ao carregar Ficha</h2>
                    <p className="text-sm">Ocorreu um problema de renderização nesta aba. Tente recarregar a página.</p>
                    <pre className="mt-4 p-4 bg-red-100 rounded text-xs overflow-auto">
                        {this.state.error?.message}
                    </pre>
                    <button
                        onClick={() => this.setState({ hasError: false })}
                        className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                    >
                        Tentar Novamente
                    </button>
                </div>
            )
        }

        return this.props.children
    }
}
