import { NextResponse, type NextRequest } from "next/server"
import { assertCsrf } from "@/lib/security/csrf"
import { verifyCaptcha } from "@/lib/security/captcha"
import { UserModel } from "@/lib/models/User"
import { z } from "zod"
import speakeasy from "speakeasy"
import bcrypt from "bcryptjs"
import { generateToken, verifyLoginTicket } from "@/lib/auth"

const login2faSchema = z.object({
  code: z.string().min(1), // 6-digit TOTP or backup code
})

export async function POST(request: NextRequest) {
  try {
    const csrf = assertCsrf(request)
    if (!csrf.ok) return NextResponse.json({ error: csrf.message }, { status: 403 })

    const captchaToken = request.headers.get("x-captcha-token") || undefined
    const ip = request.headers.get("x-forwarded-for") || undefined
    const captcha = await verifyCaptcha(captchaToken, ip || undefined)
    if (!captcha.ok) return NextResponse.json({ error: captcha.message || "Captcha failed" }, { status: 400 })

    const body = await request.json()
    const parsed = login2faSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed", details: parsed.error.errors }, { status: 400 })
    }

    const ticket = request.cookies.get("login-ticket")?.value
    if (!ticket) return NextResponse.json({ error: "Missing login ticket" }, { status: 401 })

    const verified = verifyLoginTicket(ticket)
    if (!verified.valid || !verified.userId) {
      return NextResponse.json({ error: "Invalid or expired login ticket" }, { status: 401 })
    }

    const user = await UserModel.findById(verified.userId)
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 })
    if (!user.totp_enabled || !user.totp_secret) {
      return NextResponse.json({ error: "2FA not enabled for this account" }, { status: 400 })
    }

    const tokenInput = parsed.data.code.trim()
    let ok = false
    if (/^\d{6}$/.test(tokenInput)) {
      ok = speakeasy.totp.verify({ secret: user.totp_secret, encoding: "base32", token: tokenInput, window: 1 })
    }
    if (!ok && user.totp_backup_codes_hash) {
      try {
        const hashes: string[] = JSON.parse(user.totp_backup_codes_hash)
        for (const h of hashes) {
          if (await bcrypt.compare(tokenInput, h)) {
            ok = true
            // consume backup code: remove matched hash and save
            const remaining = hashes.filter((x) => x !== h)
            await UserModel.setBackupCodesHash(user.id, JSON.stringify(remaining))
            break
          }
        }
      } catch {}
    }

    if (!ok) return NextResponse.json({ error: "Invalid 2FA code" }, { status: 400 })

    // Issue final auth token and clear login-ticket
    const authToken = generateToken(user)
    const resp = NextResponse.json({ message: "2FA success" })

    resp.cookies.set("auth-token", authToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    })
    resp.cookies.set("login-ticket", "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", maxAge: 0, path: "/" })

    return resp
  } catch (e) {
    console.error("2FA login error", e)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
