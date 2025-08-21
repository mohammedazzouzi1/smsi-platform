// API route for generating PDF certificates
import { NextResponse } from "next/server"
import { UserModel } from "@/lib/models/User"
import { ModuleModel } from "@/lib/models/Module"
import { ResultModel } from "@/lib/models/Result"
import { CertificateGenerator } from "@/lib/pdf-generator"
import { requireAuth } from "@/lib/middleware/auth"
import { z } from "zod"
import { badRequest, notFound, serverError } from "@/lib/http"

const generateCertificateSchema = z.object({
  module_id: z.number(),
})

export const POST = requireAuth(async (request) => {
  try {
    const { user } = request
    const body = await request.json()

    // Validate input
    const validation = generateCertificateSchema.safeParse(body)
    if (!validation.success) return badRequest("Invalid request data", validation.error.errors)

    const { module_id } = validation.data

    // Get user data
    const userData = await UserModel.findById(user!.userId)
    if (!userData) return notFound("User not found")

    // Get module data
    const moduleData = await ModuleModel.findById(module_id)
    if (!moduleData) return notFound("Module not found")

    // Get result data
    const result = await ResultModel.findByUserAndModule(user!.userId, module_id)
    if (!result) return notFound("No quiz result found for this module")

    // Check if user passed the quiz
    if (!result.passed) return badRequest("Certificate not available - quiz not passed")

    // Generate certificate ID
    const certificateId = CertificateGenerator.generateCertificateId(
      user!.userId,
      module_id,
      new Date(result.completed_at),
    )

    // Prepare certificate data
    const certificateData = {
      userName: userData.name,
      userEmail: userData.email,
      moduleName: moduleData.title,
      score: result.score,
      completionDate: new Date(result.completed_at),
      certificateId,
    }

    // Persist certificate code (use generated certificateId)
    await ResultModel.setCertificateCode(user!.userId, module_id, certificateId)

    // Generate PDF
    const pdf = CertificateGenerator.generateCertificate(certificateData, {
      config: {
        brandName: process.env.CERT_BRAND_NAME || undefined,
        brandInitials: process.env.CERT_BRAND_INITIALS || undefined,
        subtitle: process.env.CERT_SUBTITLE || undefined,
        signatoryName: process.env.CERT_SIGNATORY || undefined,
        dateFormat: process.env.CERT_DATE_FORMAT || undefined,
      },
    })

    // Mark certificate as generated in database
    await ResultModel.markCertificateGenerated(user!.userId, module_id)

    // Return PDF as buffer
    const pdfBuffer = Buffer.from(pdf.output("arraybuffer"))

    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="SMSI-Certificate-${moduleData.title.replace(/\s+/g, "-")}-${certificateId}.pdf"`,
        "Content-Length": pdfBuffer.length.toString(),
      },
    })
  } catch (error) {
    console.error("Generate certificate error:", error)
    return serverError("Failed to generate certificate")
  }
})
