import { NextResponse, type NextRequest } from "next/server"
import { assertCsrf } from "@/lib/security/csrf"
import { verifyCaptcha } from "@/lib/security/captcha"
import { requireAuth } from "@/lib/middleware/auth"
import { UserModel } from "@/lib/models/User"
import { z } from "zod"
import bcrypt from "bcryptjs"
import speakeasy from "speakeasy"

const disableSchema = z.object({
  password: z.string().min(1),
  code: z.string().optional(), // allow TOTP or backup code
})

export const POST = requireAuth(async (request: NextRequest & { user?: { userId: number } }) => {
  try {
    const csrf = assertCsrf(request)
    if (!csrf.ok) return NextResponse.json({ error: csrf.message }, { status: 403 })

    const captchaToken = request.headers.get("x-captcha-token") || undefined
    const ip = request.headers.get("x-forwarded-for") || undefined
    const captcha = await verifyCaptcha(captchaToken, ip || undefined)
    if (!captcha.ok) return NextResponse.json({ error: captcha.message || "Captcha failed" }, { status: 400 })

    const body = await request.json()
    const parsed = disableSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed", details: parsed.error.errors }, { status: 400 })
    }

    const user = await UserModel.findById(request.user!.userId)
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 })

    // verify password
    const passOk = await bcrypt.compare(parsed.data.password, user.password)
    if (!passOk) return NextResponse.json({ error: "Invalid password" }, { status: 401 })

    // if 2FA is enabled and secret exists and a code was provided, verify it (TOTP or backup)
    if (user.totp_enabled && user.totp_secret && parsed.data.code) {
      const token = parsed.data.code.trim()
      let codeOk = false
      if (/^\d{6}$/.test(token)) {
        codeOk = speakeasy.totp.verify({ secret: user.totp_secret, encoding: "base32", token, window: 1 })
      } else if (user.totp_backup_codes_hash) {
        try {
          const hashes: string[] = JSON.parse(user.totp_backup_codes_hash)
          for (const h of hashes) {
            if (await bcrypt.compare(token, h)) {
              codeOk = true
              break
            }
          }
        } catch {}
      }
      if (!codeOk) return NextResponse.json({ error: "Invalid 2FA code" }, { status: 400 })
    }

    await UserModel.disableTotp(user.id)
    return NextResponse.json({ message: "2FA disabled" })
  } catch (e) {
    console.error("2FA disable error", e)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})
