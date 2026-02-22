const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || ''

declare global {
    interface Window {
        google?: {
            accounts: {
                id: {
                    initialize: (config: GoogleInitConfig) => void
                    renderButton: (element: HTMLElement, config: GoogleButtonConfig) => void
                    prompt: () => void
                    revoke: (email: string, callback: () => void) => void
                }
            }
        }
    }
}

interface GoogleInitConfig {
    client_id: string
    callback: (response: GoogleCredentialResponse) => void
    auto_select?: boolean
    cancel_on_tap_outside?: boolean
}

interface GoogleButtonConfig {
    type?: 'standard' | 'icon'
    theme?: 'outline' | 'filled_blue' | 'filled_black'
    size?: 'large' | 'medium' | 'small'
    text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin'
    shape?: 'rectangular' | 'pill' | 'circle' | 'square'
    logo_alignment?: 'left' | 'center'
    width?: string
    locale?: string
}

export interface GoogleCredentialResponse {
    credential: string
    select_by: string
    clientId?: string
}

export class GoogleAuthService {
    private static initialized = false

    static isAvailable(): boolean {
        return !!GOOGLE_CLIENT_ID && !!window.google?.accounts
    }

    static initialize(callback: (response: GoogleCredentialResponse) => void): void {
        if (!window.google?.accounts || !GOOGLE_CLIENT_ID) return

        window.google.accounts.id.initialize({
            client_id: GOOGLE_CLIENT_ID,
            callback,
            auto_select: false,
            cancel_on_tap_outside: true,
        })

        this.initialized = true
    }

    static renderButton(element: HTMLElement): void {
        if (!window.google?.accounts || !this.initialized) return

        window.google.accounts.id.renderButton(element, {
            type: 'standard',
            theme: 'outline',
            size: 'large',
            text: 'continue_with',
            shape: 'rectangular',
            logo_alignment: 'left',
            width: '100%',
            locale: 'pt-BR',
        })
    }

    static getClientId(): string {
        return GOOGLE_CLIENT_ID
    }
}
