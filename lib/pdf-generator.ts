// PDF certificate generator using jsPDF
import jsPDF from "jspdf"
import fs from "fs"
import path from "path"
import { format as formatDate } from "date-fns"

export interface CertificateData {
  userName: string
  userEmail: string
  moduleName: string
  score: number
  completionDate: Date
  certificateId: string
}

export interface CertificateTheme {
  backgroundRgb: [number, number, number]
  borderPrimaryRgb: [number, number, number]
  borderSecondaryRgb: [number, number, number]
  textDarkRgb: [number, number, number]
  textMutedRgb: [number, number, number]
  primaryRgb: [number, number, number]
  successRgb: [number, number, number]
}

export interface CertificateConfig {
  brandName: string
  brandInitials: string
  subtitle: string
  signatoryName: string
  logoCandidates: string[]
  dateFormat: string
}

export const defaultCertificateTheme: CertificateTheme = {
  backgroundRgb: [248, 250, 252],
  borderPrimaryRgb: [59, 130, 246],
  borderSecondaryRgb: [147, 197, 253],
  textDarkRgb: [31, 41, 55],
  textMutedRgb: [107, 114, 128],
  primaryRgb: [59, 130, 246],
  successRgb: [16, 185, 129],
}

export const defaultCertificateConfig: CertificateConfig = {
  brandName: "SMSI Platform",
  brandInitials: "SP",
  subtitle: "Cybersecurity Awareness Training",
  signatoryName: "ASSOU & AZZOUZI - SMSI PLATFORM",
  logoCandidates: ["logo.png", "logo.jpg", "logo.jpeg", "placeholder-logo.png"],
  dateFormat: "dd/MM/yyyy",
}

export class CertificateGenerator {
  private static cachedLogoDataUrl: string | null = null
  private static cachedLogoFormat: "PNG" | "JPEG" | null = null

  private static addBackground(doc: jsPDF, theme: CertificateTheme): void {
    // Add subtle background pattern
    doc.setFillColor(...theme.backgroundRgb) // Very light blue-gray
    doc.rect(0, 0, 210, 297, "F") // A4 size background

    // Add border
    doc.setDrawColor(...theme.borderPrimaryRgb) // Blue border
    doc.setLineWidth(2)
    doc.rect(10, 10, 190, 277)

    // Add inner border
    doc.setDrawColor(...theme.borderSecondaryRgb) // Light blue
    doc.setLineWidth(0.5)
    doc.rect(15, 15, 180, 267)
  }

  private static addHeader(doc: jsPDF, config: CertificateConfig, theme: CertificateTheme): void {
    // Place brand at top-left; text aligned left next to it
    const logoX = 20
    const logoY = 18
    const logoW = 32
    const logoH = 32

    const added = CertificateGenerator.tryAddLogoAt(doc, logoX, logoY, logoW, logoH, config)
    if (!added) {
      // Fallback: blue circle with initials at the same spot
      doc.setFillColor(...theme.primaryRgb)
      doc.circle(logoX + logoW / 2, logoY + logoH / 2, 14, "F")
      doc.setTextColor(255, 255, 255)
      doc.setFontSize(12)
      doc.setFont("helvetica", "bold")
      doc.text(config.brandInitials, logoX + logoW / 2, logoY + logoH / 2 + 4, { align: "center" })
    }

    // Company name to the right of the logo
    const textX = logoX + logoW + 8
    doc.setTextColor(...theme.textDarkRgb)
    doc.setFont("helvetica", "bold")
    doc.setFontSize(22)
    doc.text(config.brandName, textX, logoY + 16, { align: "left" })

    // Subtitle
    doc.setFontSize(11)
    doc.setFont("helvetica", "normal")
    doc.setTextColor(...theme.textMutedRgb)
    doc.text(config.subtitle, textX, logoY + 26, { align: "left" })
  }

  private static tryAddLogoAt(doc: jsPDF, x: number, y: number, w: number, h: number, config: CertificateConfig): boolean {
    try {
      // Use cached logo if available
      if (CertificateGenerator.cachedLogoDataUrl && CertificateGenerator.cachedLogoFormat) {
        doc.addImage(
          CertificateGenerator.cachedLogoDataUrl,
          CertificateGenerator.cachedLogoFormat as any,
          x,
          y,
          w,
          h,
        )
        return true
      }

      // Attempt to load and cache a logo once
      for (const fileName of config.logoCandidates) {
        const filePath = path.resolve(process.cwd(), "public", fileName)
        if (!fs.existsSync(filePath)) continue

        const fileExt = path.extname(fileName).toLowerCase()
        const mime = fileExt === ".png" ? "image/png" : "image/jpeg"
        const format = fileExt === ".png" ? "PNG" : "JPEG"
        const imageData = fs.readFileSync(filePath).toString("base64")
        const dataUrl = `data:${mime};base64,${imageData}`

        CertificateGenerator.cachedLogoDataUrl = dataUrl
        CertificateGenerator.cachedLogoFormat = format as any

        doc.addImage(dataUrl, format as any, x, y, w, h)
        return true
      }
    } catch {
      // Silently fall back if anything goes wrong
    }
    // No logo found
    return false
  }

  // removed vector fallback; keep simple and reliable

  private static addCertificateTitle(doc: jsPDF, theme: CertificateTheme): void {
    // Certificate title
    doc.setFontSize(36)
    doc.setFont("helvetica", "bold")
    doc.setTextColor(...theme.primaryRgb) // Blue
    doc.text("CERTIFICATE", 105, 100, { align: "center" })

    doc.setFontSize(18)
    doc.setTextColor(...theme.textDarkRgb)
    doc.text("OF COMPLETION", 105, 115, { align: "center" })

    // Decorative line
    doc.setDrawColor(...theme.primaryRgb)
    doc.setLineWidth(1)
    doc.line(60, 125, 150, 125)
  }

  private static addCertificateContent(doc: jsPDF, data: CertificateData, theme: CertificateTheme, config: CertificateConfig): void {
    const { userName, moduleName, score, completionDate } = data

    // "This is to certify that" text
    doc.setFontSize(14)
    doc.setFont("helvetica", "normal")
    doc.setTextColor(...theme.textDarkRgb)
    doc.text("This is to certify that", 105, 145, { align: "center" })

    // User name
    doc.setFontSize(28)
    doc.setFont("helvetica", "bold")
    doc.setTextColor(...theme.primaryRgb)
    doc.text(userName, 105, 165, { align: "center" })

    // Achievement text
    doc.setFontSize(14)
    doc.setFont("helvetica", "normal")
    doc.setTextColor(...theme.textDarkRgb)
    doc.text("has successfully completed the cybersecurity training module", 105, 185, { align: "center" })

    // Module name
    doc.setFontSize(20)
    doc.setFont("helvetica", "bold")
    doc.setTextColor(...theme.successRgb) // Green
    doc.text(`"${moduleName}"`, 105, 205, { align: "center" })

    // Score and date
    doc.setFontSize(12)
    doc.setFont("helvetica", "normal")
    doc.setTextColor(...theme.textDarkRgb)
    const formattedDate = formatDate(completionDate, config.dateFormat)
    doc.text(`with a score of ${score.toFixed(1)}% on ${formattedDate}`, 105, 225, {
      align: "center",
    })

    // Compliance statement
    doc.setFontSize(10)
    doc.setTextColor(...theme.textMutedRgb)
    doc.text("This training is compliant with ISO 27001, ISO 27002, ISO 27005, and RGPD regulations", 105, 240, {
      align: "center",
    })
  }

  private static addSignatureArea(doc: jsPDF, data: CertificateData, theme: CertificateTheme, config: CertificateConfig): void {
    // Signature line
    doc.setDrawColor(...theme.textMutedRgb)
    doc.setLineWidth(0.5)
    doc.line(130, 260, 180, 260)

    // Signatory name above the line (centered on the line)
    doc.setFontSize(12)
    doc.setFont("helvetica", "bold")
    doc.setTextColor(...theme.textDarkRgb)
    doc.text(config.signatoryName, 155, 255, { align: "center" })

    // Signature label
    doc.setFontSize(10)
    doc.setTextColor(...theme.textMutedRgb)
    doc.text("Authorized Signature", 155, 270, { align: "center" })

    // Date
    doc.text(`Date: ${formatDate(data.completionDate, config.dateFormat)}`, 30, 270)

    // Certificate ID
    doc.setFontSize(8)
    doc.text(`Certificate ID: ${data.certificateId}`, 30, 280)
  }

  private static addFooter(doc: jsPDF, theme: CertificateTheme): void {
    // Footer text
    doc.setFontSize(8)
    doc.setTextColor(...theme.textMutedRgb)
    doc.text("This certificate verifies completion of cybersecurity awareness training", 105, 290, { align: "center" })
    doc.text("and demonstrates commitment to information security best practices.", 105, 295, { align: "center" })
  }

  public static generateCertificate(
    data: CertificateData,
    options?: { config?: Partial<CertificateConfig>; theme?: Partial<CertificateTheme> },
  ): jsPDF {
    // Create new PDF document
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    })

    // Merge defaults with provided options, ignoring undefined to avoid overwriting with invalid values
    const providedConfig = Object.fromEntries(
      Object.entries(options?.config || {}).filter(([, v]) => v !== undefined && v !== null),
    ) as Partial<CertificateConfig>
    const providedTheme = Object.fromEntries(
      Object.entries(options?.theme || {}).filter(([, v]) => v !== undefined && v !== null),
    ) as Partial<CertificateTheme>

    const config: CertificateConfig = { ...defaultCertificateConfig, ...providedConfig }
    const theme: CertificateTheme = { ...defaultCertificateTheme, ...providedTheme }

    // Build certificate
    this.addBackground(doc, theme)
    this.addHeader(doc, config, theme)
    this.addCertificateTitle(doc, theme)
    this.addCertificateContent(doc, data, theme, config)
    this.addSignatureArea(doc, data, theme, config)
    this.addFooter(doc, theme)

    return doc
  }

  public static generateCertificateId(userId: number, moduleId: number, timestamp: Date): string {
    // Generate unique certificate ID
    const year = timestamp.getFullYear()
    const month = String(timestamp.getMonth() + 1).padStart(2, "0")
    const day = String(timestamp.getDate()).padStart(2, "0")
    const userPart = String(userId).padStart(4, "0")
    const modulePart = String(moduleId).padStart(2, "0")
    const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase()

    return `SMSI-${year}${month}${day}-${userPart}-${modulePart}-${randomPart}`
  }
}
