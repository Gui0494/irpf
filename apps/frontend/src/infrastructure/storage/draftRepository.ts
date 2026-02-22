import { db, LocalDraft } from './db'
import { EncryptionService } from './encryptionService'
import { DeclarationState } from 'fiscal-core'
import { TokenManager } from '../auth/tokenManager'

class DraftRepositoryImpl {

    // Uses the user's JWT or ID as the encryption secret.
    // In a truly secure 0-knowledge system, the user would provide a master password that never leaves the browser.
    // For this SaaS, we use a derived token footprint to encrypt at rest locally.
    private getSecret() {
        const token = TokenManager.getToken()
        if (!token) throw new Error("User not authenticated")
        return token.substring(token.length - 32) || 'fallback-dev-secret-32-chars-long!'
    }

    private getUserId() {
        const payload = TokenManager.getPayload()
        return payload?.id || 'unknown'
    }

    async saveDraft(id: string, state: DeclarationState): Promise<void> {
        const secret = this.getSecret()
        const userId = this.getUserId()

        // Encrypt the sensitive payload
        const encryptedPayload = await EncryptionService.encryptData(state, secret)

        const draft: LocalDraft = {
            id,
            userId,
            taxYear: state.taxYear,
            updatedAt: Date.now(),
            isSynced: false,
            encryptedPayload
        }

        await db.drafts.put(draft)
    }

    async loadDraft(id: string): Promise<DeclarationState | null> {
        const draft = await db.drafts.get(id)
        if (!draft || !draft.encryptedPayload) return null

        // Ensure user isolation
        if (draft.userId !== this.getUserId()) return null

        try {
            const secret = this.getSecret()
            const state = await EncryptionService.decryptData<DeclarationState>(draft.encryptedPayload, secret)
            return state
        } catch (err) {
            console.error("Erro ao descriptografar rascunho local:", err)
            return null
        }
    }

    async getAllDrafts(): Promise<LocalDraft[]> {
        return db.drafts.where('userId').equals(this.getUserId()).reverse().sortBy('updatedAt')
    }

    async markAsSynced(id: string): Promise<void> {
        await db.drafts.update(id, { isSynced: true })
    }

    async deleteDraft(id: string): Promise<void> {
        await db.drafts.delete(id)
    }
}

export const DraftRepository = new DraftRepositoryImpl()
