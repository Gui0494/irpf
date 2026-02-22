// Use the native Web Crypto API to ensure high performance and OWASP compliance

// Generates a random AES-GCM key derived from a user password/token.
// In a real application, you might derive this from their session token.
async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
    const enc = new TextEncoder()
    const keyMaterial = await window.crypto.subtle.importKey(
        "raw",
        enc.encode(password),
        { name: "PBKDF2" },
        false,
        ["deriveBits", "deriveKey"]
    )

    return window.crypto.subtle.deriveKey(
        {
            name: "PBKDF2",
            salt: salt,
            iterations: 100000,
            hash: "SHA-256"
        },
        keyMaterial,
        { name: "AES-GCM", length: 256 },
        true,
        ["encrypt", "decrypt"]
    )
}

export const EncryptionService = {
    /**
     * Encrypts a JSON payload using AES-256-GCM
     * Returns a base64 string combining salt, iv, and cipher text for easy storage
     */
    async encryptData(data: object, userSecret: string): Promise<string> {
        const enc = new TextEncoder()
        const salt = window.crypto.getRandomValues(new Uint8Array(16))
        const iv = window.crypto.getRandomValues(new Uint8Array(12))
        const key = await deriveKey(userSecret, salt)

        const encodedData = enc.encode(JSON.stringify(data))

        const cipherBuffer = await window.crypto.subtle.encrypt(
            { name: "AES-GCM", iv: iv },
            key,
            encodedData
        )

        // Combine salt, iv, and ciphertext into one payload buffer
        const cipherArray = new Uint8Array(cipherBuffer)
        const payload = new Uint8Array(salt.length + iv.length + cipherArray.length)
        payload.set(salt, 0)
        payload.set(iv, salt.length)
        payload.set(cipherArray, salt.length + iv.length)

        // Convert to base64 for easy string storage in Dexie
        return btoa(String.fromCharCode(...payload))
    },

    /**
     * Decrypts a base64 payload encrypted by `encryptData`
     */
    async decryptData<T = any>(encryptedBase64: string, userSecret: string): Promise<T> {
        const dec = new TextDecoder()

        const binaryStr = atob(encryptedBase64)
        const payload = new Uint8Array(binaryStr.length)
        for (let i = 0; i < binaryStr.length; i++) {
            payload[i] = binaryStr.charCodeAt(i)
        }

        const salt = payload.slice(0, 16)
        const iv = payload.slice(16, 28)
        const cipherArray = payload.slice(28)

        const key = await deriveKey(userSecret, salt)

        try {
            const decryptedBuffer = await window.crypto.subtle.decrypt(
                { name: "AES-GCM", iv: iv },
                key,
                cipherArray
            )
            return JSON.parse(dec.decode(decryptedBuffer))
        } catch (err) {
            throw new Error("Failed to decrypt data. Invalid key or corrupted payload.")
        }
    }
}
