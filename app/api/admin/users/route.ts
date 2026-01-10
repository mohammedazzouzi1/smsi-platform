// Admin API for user management
import { NextResponse } from "next/server"
import { UserModel } from "@/lib/models/User"
import { requireRole } from "@/lib/middleware/auth"
import { z } from "zod"
import { SubscriptionModel } from "@/lib/models/Subscription"
import { PlanModel } from "@/lib/models/Plan"

// User creation schema for admin
const createUserSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["user", "admin"]).default("user"),
  consent_rgpd: z.boolean().default(true),
})

const setPlanSchema = z.object({
  user_id: z.number().int().positive(),
  plan_slug: z.enum(["free", "plus", "pro"]),
  billing_interval: z.enum(["month", "year"]).default("month"),
})

// Get all users (admin only)
export const GET = requireRole("admin")(async (request) => {
  try {
    const url = new URL(request.url)
    const page = Number.parseInt(url.searchParams.get("page") || "1")
    const limit = Number.parseInt(url.searchParams.get("limit") || "50")
    const offset = (page - 1) * limit

    const users = await UserModel.findAll(limit, offset)
    const stats = await UserModel.getStats()

    // Enrich with current plan info (latest subscription)
    const enriched = await Promise.all(
      users.map(async (u) => {
        const sub = await SubscriptionModel.getByUserId(u.id)
        const plan_slug = sub?.plan?.slug || "free"
        const plan_name = sub?.plan?.name || "Free"
        const plan_status = sub?.status || null
        return { ...u, plan_slug, plan_name, plan_status }
      }),
    )

    return NextResponse.json({
      users: enriched,
      pagination: {
        page,
        limit,
        total: stats.total,
        pages: Math.ceil(stats.total / limit),
      },
      stats,
    })
  } catch (error) {
    console.error("Get users error:", error)
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 })
  }
})

// Create new user (admin only)
export const POST = requireRole("admin")(async (request) => {
  try {
    const body = await request.json()

    // Validate input
    const validation = createUserSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json({ error: "Validation failed", details: validation.error.errors }, { status: 400 })
    }

    const userData = validation.data

    // Check if user already exists
    const existingUser = await UserModel.findByEmail(userData.email)
    if (existingUser) {
      return NextResponse.json({ error: "User with this email already exists" }, { status: 409 })
    }

    // Create user
    const user = await UserModel.create(userData)

    return NextResponse.json({
      message: "User created successfully",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        created_at: user.created_at,
      },
    })
  } catch (error) {
    console.error("Create user error:", error)
    return NextResponse.json({ error: "Failed to create user" }, { status: 500 })
  }
})

// Set user's plan (admin only)
export const PATCH = requireRole("admin")(async (request) => {
  try {
    const body = await request.json()
    const parsed = setPlanSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed", details: parsed.error.errors }, { status: 400 })
    }

    const { user_id, plan_slug, billing_interval } = parsed.data
    const plan = await PlanModel.findBySlug(plan_slug)
    if (!plan) {
      return NextResponse.json({ error: "Plan not found" }, { status: 404 })
    }

    await SubscriptionModel.setUserPlan(user_id, plan.id, billing_interval)
    return NextResponse.json({ message: "User plan updated" })
  } catch (error) {
    console.error("Set user plan error:", error)
    return NextResponse.json({ error: "Failed to update user plan" }, { status: 500 })
  }
})
