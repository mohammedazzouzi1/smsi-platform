import { NextResponse, type NextRequest } from "next/server"
import { assertCsrf } from "@/lib/security/csrf"
import { verifyCaptcha } from "@/lib/security/captcha"
import { requireAuth } from "@/lib/middleware/auth"
import { UserModel } from "@/lib/models/User"
import { z } from "zod"
import speakeasy from "speakeasy"
import bcrypt from "bcryptjs"

const verifySchema = z.object({
  code: z.string().regex(/^\d{6}$/),
})

function generateBackupCodes(count = 10): string[] {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789" // avoid confusing chars
  const codes: string[] = []
  for (let i = 0; i < count; i++) {
    let c = ""
    for (let j = 0; j < 10; j++) c += alphabet[Math.floor(Math.random() * alphabet.length)]
    codes.push(c)
  }
  return codes
}

export const POST = requireAuth(async (request: NextRequest & { user?: { userId: number } }) => {
  try {
    const csrf = assertCsrf(request)
    if (!csrf.ok) return NextResponse.json({ error: csrf.message }, { status: 403 })

    const captchaToken = request.headers.get("x-captcha-token") || undefined
    const ip = request.headers.get("x-forwarded-for") || undefined
    const captcha = await verifyCaptcha(captchaToken, ip || undefined)
    if (!captcha.ok) return NextResponse.json({ error: captcha.message || "Captcha failed" }, { status: 400 })

    const body = await request.json()
    const parsed = verifySchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed", details: parsed.error.errors }, { status: 400 })
    }

    const user = await UserModel.findById(request.user!.userId)
    if (!user || !user.totp_secret) {
      return NextResponse.json({ error: "2FA not initialized" }, { status: 400 })
    }

    const ok = speakeasy.totp.verify({ secret: user.totp_secret, encoding: "base32", token: parsed.data.code, window: 1 })
    if (!ok) return NextResponse.json({ error: "Invalid code" }, { status: 400 })

    // enable 2FA and set verified timestamp
    await UserModel.enableTotp(user.id)

    // generate backup codes, hash each, store json string of hashes
    const backupCodes = generateBackupCodes(10)
    const hashed = await Promise.all(backupCodes.map((c) => bcrypt.hash(c, 12)))
    await UserModel.setBackupCodesHash(user.id, JSON.stringify(hashed))

    return NextResponse.json({ message: "2FA enabled", backupCodes })
  } catch (e) {
    console.error("2FA verify error", e)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
})
