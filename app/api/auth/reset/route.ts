import { NextResponse } from "next/server"
import { z } from "zod"
import { PasswordResetModel } from "@/lib/models/PasswordReset"
import { UserModel } from "@/lib/models/User"
import { assertCsrf } from "@/lib/security/csrf"
import { verifyCaptcha } from "@/lib/security/captcha"

const schema = z
  .object({
    token: z.string().min(10).optional(),
    code: z.string().regex(/^\d{6}$/).optional(),
    password: z.string().min(8),
  })
  .refine((d) => !!(d.token || d.code), {
    message: "Provide a token or a 6-digit code",
    path: ["token"],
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
    if (!parsed.success) return NextResponse.json({ error: "Invalid data" }, { status: 400 })

    const { token, code, password } = parsed.data
    const result = token
      ? await PasswordResetModel.consume(token)
      : await PasswordResetModel.consumeCode(code as string)
    if (!result) return NextResponse.json({ error: "Invalid or expired token" }, { status: 400 })

    await UserModel.update(result.userId, { password })

    return NextResponse.json({ message: "Password updated successfully" })
  } catch (e) {
    return NextResponse.json({ error: "Failed to reset password" }, { status: 500 })
  }
}
