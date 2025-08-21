import { NextResponse } from "next/server"
import { z } from "zod"
import { EmailVerificationModel } from "@/lib/models/EmailVerification"
import { sendVerificationCodeEmail, sendVerificationEmail } from "@/lib/email"
import { assertCsrf } from "@/lib/security/csrf"
import { verifyCaptcha } from "@/lib/security/captcha"

const schema = z.object({
  email: z.string().email(),
  method: z.enum(["link", "code"]).optional().default("link"),
})

export const POST = async (request: Request) => {
  try {
    // CSRF and optional Captcha
    const csrf = assertCsrf(request as any)
    if (!csrf.ok) return NextResponse.json({ error: csrf.message }, { status: 403 })
    const captchaToken = request.headers.get("x-captcha-token") || undefined
    const ip = request.headers.get("x-forwarded-for") || undefined
    const captcha = await verifyCaptcha(captchaToken, ip || undefined)
    if (!captcha.ok) return NextResponse.json({ error: captcha.message || "Captcha failed" }, { status: 400 })

    const body = await request.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: "Invalid email" }, { status: 400 })

    const { email, method } = parsed.data

    if (method === "code") {
      // Create code and email it
      const { code, expiresAt } = await EmailVerificationModel.createCode(email)
      try {
        await sendVerificationCodeEmail(email, code)
        return NextResponse.json({ message: "Verification code sent" })
      } catch (e) {
        const inDev = process.env.NODE_ENV !== "production"
        if (inDev) {
          return NextResponse.json({ message: "Verification code (dev)", code, expiresAt })
        }
        return NextResponse.json({ error: "Failed to send email" }, { status: 500 })
      }
    } else {
      // Create verification token and link
      const { token, expiresAt } = await EmailVerificationModel.create(email)
      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
      const params = new URLSearchParams({ email, token })
      const verificationLink = `${baseUrl}/register?${params.toString()}`

      try {
        await sendVerificationEmail(email, verificationLink)
        return NextResponse.json({ message: "Verification email sent" })
      } catch (e) {
        const inDev = process.env.NODE_ENV !== "production"
        if (inDev) {
          return NextResponse.json({ message: "Verification link (dev)", verificationLink, expiresAt })
        }
        return NextResponse.json({ error: "Failed to send email" }, { status: 500 })
      }
    }
  } catch (e) {
    return NextResponse.json({ error: "Failed to process request" }, { status: 500 })
  }
}
