import { NextResponse } from "next/server"
import { ResultModel } from "@/lib/models/Result"
import { ModuleModel } from "@/lib/models/Module"
import { UserModel } from "@/lib/models/User"
import { badRequest, notFound, serverError } from "@/lib/http"

export async function GET(_: Request, { params }: { params: { code: string } }) {
  try {
    const raw = decodeURIComponent(params.code || "")
    const code = raw.normalize("NFC").trim()
    if (!code) return badRequest("Missing code")

    // Try direct match first
    let result = await ResultModel.findByCertificateCode(code)

    // If not found, try common variants
    if (!result) {
      const variants = new Set<string>()
      variants.add(code.toUpperCase())
      variants.add(code.toLowerCase())
      if (code.includes(":")) variants.add(code.replace(":", "-"))
      if (code.includes("-")) variants.add(code.replace("-", ":"))
      for (const v of variants) {
        // eslint-disable-next-line no-await-in-loop
        const candidate = await ResultModel.findByCertificateCode(v)
        if (candidate) {
          result = candidate
          break
        }
      }
    }

    if (!result) {
      // eslint-disable-next-line no-console
      console.warn("Certificate not found for code:", code)
      return notFound("Certificate not found")
    }

    const [moduleData, userData] = await Promise.all([
      ModuleModel.findById(result.module_id),
      UserModel.findById(result.user_id),
    ])

    if (!moduleData || !userData) return notFound("Related data not found")

    return NextResponse.json({
      valid: true,
      certificate: {
        code,
        user_name: userData.name,
        user_email: userData.email,
        module_title: moduleData.title,
        score: result.score,
        passed: result.passed,
        completed_at: result.completed_at,
        generated: result.certificate_generated,
        verified_at: result.certificate_verified_at || null,
      },
    })
  } catch (err) {
    console.error("Verify certificate error:", err)
    return serverError("Failed to verify certificate")
  }
}
