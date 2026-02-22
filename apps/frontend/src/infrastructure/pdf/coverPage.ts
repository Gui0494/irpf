import { PDFContext } from './pdfGenerator'

export async function generateCoverPage({ doc, state }: PDFContext) {
    doc.setFillColor(30, 58, 138) // tailwind blue-900
    doc.rect(0, 0, 210, 297, 'F')

    doc.setTextColor(255, 255, 255)
    doc.setFontSize(28)
    doc.setFont("helvetica", "bold")
    doc.text("IRPF PRO V4", 105, 80, { align: 'center' })

    doc.setFontSize(16)
    doc.setFont("helvetica", "normal")
    doc.text(`Relatório de Inteligência Fiscal - Ano Calendário ${state.taxYear}`, 105, 95, { align: 'center' })

    doc.setDrawColor(255, 255, 255)
    doc.line(40, 110, 170, 110)

    doc.setFontSize(14)
    doc.text("Contribuinte:", 105, 130, { align: 'center' })
    doc.setFontSize(18)
    doc.setFont("helvetica", "bold")
    doc.text(state.taxpayer?.name || "NÃO IDENTIFICADO", 105, 140, { align: 'center' })
    doc.setFontSize(12)
    doc.setFont("helvetica", "normal")
    doc.text(`CPF: ${state.taxpayer?.cpf || "000.000.000-00"}`, 105, 148, { align: 'center' })

    if (state.status === 'DRAFT') {
        doc.setFillColor(239, 68, 68) // bg-red-500
        doc.rect(75, 160, 60, 12, 'F')
        doc.setTextColor(255, 255, 255)
        doc.setFont("helvetica", "bold")
        doc.text("RASCUNHO", 105, 168, { align: 'center' })
    } else {
        doc.setFillColor(16, 185, 129) // emerald-500
        doc.rect(75, 160, 60, 12, 'F')
        doc.setTextColor(255, 255, 255)
        doc.setFont("helvetica", "bold")
        doc.text("FINALIZADO", 105, 168, { align: 'center' })
    }

    doc.setFontSize(9)
    doc.setTextColor(200, 200, 200)
    doc.text("Documento auxiliar gerado eletronicamente. Não substitui o recibo oficial da RFB.", 105, 280, { align: 'center' })

    // reset colors for next pages
    doc.setTextColor(0, 0, 0)
}
