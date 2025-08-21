import { NextResponse } from "next/server"
import { z } from "zod"
import { UserModel } from "@/lib/models/User"
import { PasswordResetModel } from "@/lib/models/PasswordReset"
import { sendResetCodeEmail, sendResetEmail } from "@/lib/email"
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
    const user = await UserModel.findByEmail(email)
    // Always respond 200 to avoid user enumeration
    if (!user) return NextResponse.json({ message: "If the email exists, a reset link has been sent." })

    // Invalidate previous tokens/codes and create a new one
    await PasswordResetModel.invalidateUserTokens(user.id)

    if (method === "code") {
      const { code, expiresAt } = await PasswordResetModel.createCode(user.id)
      try {
        await sendResetCodeEmail(user.email, code)
        return NextResponse.json({ message: "Reset code sent" })
      } catch (e) {
        const inDev = process.env.NODE_ENV !== "production"
        if (inDev) {
          return NextResponse.json({ message: "Reset code (dev)", code, expiresAt })
        }
        return NextResponse.json({ error: "Failed to send email" }, { status: 500 })
      }
    } else {
      const { token, expiresAt } = await PasswordResetModel.create(user.id)
      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
      const resetLink = `${baseUrl}/reset-password/${token}`
      try {
        await sendResetEmail(user.email, resetLink)
        return NextResponse.json({ message: "Reset email sent" })
      } catch (e) {
        // Fallback: still return link in dev to unblock
        const inDev = process.env.NODE_ENV !== "production"
        if (inDev) {
          return NextResponse.json({ message: "Reset link generated (dev)", resetLink, expiresAt })
        }
        return NextResponse.json({ error: "Failed to send email" }, { status: 500 })
      }
    }
  } catch (e) {
    return NextResponse.json({ error: "Failed to process request" }, { status: 500 })
  }
}
