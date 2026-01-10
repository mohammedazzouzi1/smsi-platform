// User registration API with RGPD compliance
import { type NextRequest, NextResponse } from "next/server"
import { UserModel } from "@/lib/models/User"
import { EmailVerificationModel } from "@/lib/models/EmailVerification"
import { validatePassword } from "@/lib/auth"
import { z } from "zod"
import { assertCsrf } from "@/lib/security/csrf"
import { verifyCaptcha } from "@/lib/security/captcha"
import { PlanModel } from "@/lib/models/Plan"
import { SubscriptionModel } from "@/lib/models/Subscription"

// Registration schema validation
const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100, "Name too long"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string(),
  consent_rgpd: z.boolean().refine((val) => val === true, "RGPD consent is required"),
  verificationToken: z.string().optional(),
  verificationCode: z.string().optional(), // 6-digit code
  planSlug: z.string().optional(),
  planInterval: z.enum(["month", "year"]).optional().default("month"),
}).refine((data) => !!(data.verificationToken || data.verificationCode), {
  message: "Provide a verification token or code",
  path: ["verificationToken"],
})

export async function POST(request: NextRequest) {
  try {
    // CSRF protection and optional Captcha
    const csrf = assertCsrf(request)
    if (!csrf.ok) return NextResponse.json({ error: csrf.message }, { status: 403 })
    const captchaToken = request.headers.get("x-captcha-token") || undefined
    const ip = request.headers.get("x-forwarded-for") || undefined
    const captcha = await verifyCaptcha(captchaToken, ip || undefined)
    if (!captcha.ok) return NextResponse.json({ error: captcha.message || "Captcha failed" }, { status: 400 })

    const body = await request.json()

    // Validate input data
    const validation = registerSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json({ error: "Validation failed", details: validation.error.errors }, { status: 400 })
    }

    const { name, email, password, confirmPassword, consent_rgpd, verificationToken, verificationCode, planSlug, planInterval } =
      validation.data

    // Check password confirmation
    if (password !== confirmPassword) {
      return NextResponse.json({ error: "Passwords do not match" }, { status: 400 })
    }

    // Validate password strength
    const passwordValidation = validatePassword(password)
    if (!passwordValidation.valid) {
      return NextResponse.json(
        { error: "Password does not meet security requirements", details: passwordValidation.errors },
        { status: 400 },
      )
    }

    // Verify email ownership with token or 6-digit code (pre-registration)
    let verified = false
    if (verificationCode) {
      verified = await EmailVerificationModel.consumeCode(email, verificationCode)
    } else if (verificationToken) {
      verified = await EmailVerificationModel.consume(email, verificationToken)
    }
    if (!verified) {
      return NextResponse.json({ error: "Email not verified or token invalid/expired" }, { status: 400 })
    }

    // Check if user already exists
    const existingUser = await UserModel.findByEmail(email)
    if (existingUser) {
      return NextResponse.json({ error: "User with this email already exists" }, { status: 409 })
    }

    // Create new user
    const user = await UserModel.create({
      name,
      email,
      password,
      consent_rgpd,
    })

    // Optional: create initial subscription if a plan was chosen during registration
    if (planSlug) {
      const plan = await PlanModel.findBySlug(planSlug)
      if (plan) {
        await SubscriptionModel.setUserPlan(user.id, plan.id, planInterval || "month")
      }
    }

    // Return success (without password)
    return NextResponse.json(
      {
        message: "User registered successfully",
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Registration error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
