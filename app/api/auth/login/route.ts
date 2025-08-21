// User login API with JWT authentication
import { type NextRequest, NextResponse } from "next/server"
import { UserModel } from "@/lib/models/User"
import { generateToken, generateLoginTicket } from "@/lib/auth"
import { z } from "zod"
import { assertCsrf } from "@/lib/security/csrf"
import { verifyCaptcha } from "@/lib/security/captcha"

// Login schema validation
const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
})

export async function POST(request: NextRequest) {
  try {
    // CSRF protection (double-submit cookie)
    const csrf = assertCsrf(request)
    if (!csrf.ok) return NextResponse.json({ error: csrf.message }, { status: 403 })

    // Optional Captcha verification (Turnstile or reCAPTCHA)
    const captchaToken = request.headers.get("x-captcha-token") || undefined
    const ip = request.headers.get("x-forwarded-for") || undefined
    const captcha = await verifyCaptcha(captchaToken, ip || undefined)
    if (!captcha.ok) return NextResponse.json({ error: captcha.message || "Captcha failed" }, { status: 400 })

    const body = await request.json()

    // Validate input data
    const validation = loginSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json({ error: "Validation failed", details: validation.error.errors }, { status: 400 })
    }

    const { email, password } = validation.data

    // Verify user credentials
    const user = await UserModel.verifyPassword(email, password)
    if (!user) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 })
    }

    // If user has 2FA enabled, return challenge and set short-lived login-ticket
    const totpEnabled = (user as any).totp_enabled ? true : false
    if (totpEnabled) {
      const ticket = generateLoginTicket(user.id, 300) // 5 minutes
      const resp = NextResponse.json({ challenge: true, message: "2FA required" })
      resp.cookies.set("login-ticket", ticket, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 5 * 60,
        path: "/",
      })
      return resp
    }

    // Otherwise, generate JWT token
    const token = generateToken(user)

    // Create response with token in httpOnly cookie
    const response = NextResponse.json({
      message: "Login successful",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    })

    // Set secure httpOnly cookie
    response.cookies.set("auth-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: "/",
    })

    return response
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
