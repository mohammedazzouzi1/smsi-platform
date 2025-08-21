import { NextResponse, type NextRequest } from "next/server"
import { assertCsrf } from "@/lib/security/csrf"
import { verifyCaptcha } from "@/lib/security/captcha"
import { requireAuth } from "@/lib/middleware/auth"
import { UserModel } from "@/lib/models/User"
import speakeasy from "speakeasy"
import QRCode from "qrcode"

export const POST = requireAuth(async (request: NextRequest & { user?: { userId: number; email: string } }) => {
  try {
    const csrf = assertCsrf(request)
    if (!csrf.ok) return NextResponse.json({ error: csrf.message }, { status: 403 })

    const captchaToken = request.headers.get("x-captcha-token") || undefined
    const ip = request.headers.get("x-forwarded-for") || undefined
    const captcha = await verifyCaptcha(captchaToken, ip || undefined)
    if (!captcha.ok) return NextResponse.json({ error: captcha.message || "Captcha failed" }, { status: 400 })

    const userId = request.user!.userId
    const userEmail = request.user!.email

    // Generate new secret and store it (totp_enabled remains false until verified)
    const secret = speakeasy.generateSecret({ name: `SMSI Platform (${userEmail})`, length: 20 })
    await UserModel.setTotpSecret(userId, secret.base32)

    const otpauthUrl = secret.otpauth_url || `otpauth://totp/SMSI%20Platform:${encodeURIComponent(userEmail)}?secret=${secret.base32}&issuer=SMSI%20Platform`
    const qrDataUrl = await QRCode.toDataURL(otpauthUrl)

    return NextResponse.json({ otpauthUrl, qrDataUrl })
  } catch (e) {
    console.error("2FA setup error", e)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})
