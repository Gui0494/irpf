import { jsPDF } from 'jspdf'
import 'jspdf-autotable'
import { DeclarationState, FinalResult } from 'fiscal-core'
import { generateCoverPage } from './coverPage'
import { generateExecutiveSummary } from './executiveSummary'
import { TokenManager } from '../auth/tokenManager'

export interface PDFContext {
    doc: jsPDF
    state: DeclarationState
    result: FinalResult
    watermark: boolean
}

export const PDFGenerator = {
    async generateDeclarationAsync(state: DeclarationState, result: FinalResult): Promise<Blob> {
        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4'
        })

        const ctx: PDFContext = {
            doc,
            state,
            result,
            watermark: state.status === 'DRAFT'
        }

        // Pass 1: Global styles and headers setup
        doc.setFont("helvetica")

        // Page 1: Cover Page
        await generateCoverPage(ctx)

        // Page 2: Executive Summary (Completo vs Simplificado)
        doc.addPage()
        await generateExecutiveSummary(ctx)

        // ... additional pages mocked for brevity 
        doc.addPage()
        doc.setFontSize(16)
        doc.text("Página 3 - Resumo de Tolerância a Risco (Mock)", 20, 30)

        // Watermark injection
        if (ctx.watermark) {
            const pageCount = doc.internal.getNumberOfPages()
            for (let i = 1; i <= pageCount; i++) {
                doc.setPage(i)
                doc.setTextColor(200, 200, 200)
                doc.setFontSize(60)
                doc.text("RASCUNHO", 40, 150, { angle: 45 })
                doc.setTextColor(0, 0, 0)
            }
        }

        // Add footer to all pages
        const pageCount = doc.internal.getNumberOfPages()
        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i)
            doc.setFontSize(8)
            doc.text(
                `Gerado pelo IRPF Pro V4 - Pág ${i} de ${pageCount} - Autenticação: ${TokenManager.getPayload()?.id.substring(0, 8)}`,
                20,
                290
            )
        }

        return doc.output('blob')
    }
}
