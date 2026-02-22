import Dexie, { type EntityTable } from 'dexie'
import { DeclarationState } from 'fiscal-core'

export interface LocalDraft {
    id: string             // UUID of the declaration (matches backend)
    userId: string         // To isolate drafts per user
    taxYear: number
    updatedAt: number      // Timestamp of last local save
    isSynced: boolean      // True if pushed to server
    encryptedPayload?: string // The AES-256-GCM encrypted DeclarationState
}

export interface AuditLogLocal {
    id: string
    action: string
    timestamp: number
    userId: string
    details: string
}

const db = new Dexie('IrpfProDatabase') as Dexie & {
    drafts: EntityTable<LocalDraft, 'id'>
    auditLog: EntityTable<AuditLogLocal, 'id'>
}

// Version 1 Schema
db.version(1).stores({
    drafts: 'id, userId, taxYear, updatedAt, isSynced', // Indexes
    auditLog: 'id, userId, timestamp'
})

export { db }
