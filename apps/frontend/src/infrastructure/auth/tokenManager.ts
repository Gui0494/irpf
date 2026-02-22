const parseJWT = (token: string) => {
    try {
        const base64Url = token.split('.')[1]
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
        const jsonPayload = decodeURIComponent(
            window.atob(base64)
                .split('')
                .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                .join('')
        )
        return JSON.parse(jsonPayload)
    } catch (e) {
        return null
    }
}

export const TokenManager = {
    setToken: (token: string) => {
        localStorage.setItem('accessToken', token)
    },
    getToken: () => {
        return localStorage.getItem('accessToken')
    },
    getPayload: () => {
        const token = localStorage.getItem('accessToken')
        return token ? parseJWT(token) : null
    },
    clearToken: () => {
        localStorage.removeItem('accessToken')
    },
    isTokenExpired: (token: string) => {
        const decoded = parseJWT(token)
        if (!decoded || !decoded.exp) return true

        // Add a 30 second buffer
        const currentTime = Math.floor(Date.now() / 1000)
        return decoded.exp < currentTime + 30
    }
}
