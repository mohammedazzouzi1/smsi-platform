// Admin API for coupons management
import { NextResponse } from "next/server"
import { requireRole } from "@/lib/middleware/auth"
import { z } from "zod"
import { CouponModel } from "@/lib/models/Coupon"

const createCouponSchema = z.object({
  code: z.string().min(3).max(50),
  applies_to_slug: z.enum(["plus", "pro"]).nullable().optional(),
  percent_off: z.number().int().min(0).max(100).nullable().optional(),
  amount_off_mad: z.number().min(0).nullable().optional(),
  max_redemptions: z.number().int().min(1).nullable().optional(),
  redeem_by: z.string().datetime().nullable().optional(),
  active: z.boolean().optional().default(true),
})

// List coupons
export const GET = requireRole("admin")(async (req) => {
  try {
    const url = new URL(req.url)
    const page = Number(url.searchParams.get("page") || 1)
    const limit = Number(url.searchParams.get("limit") || 100)
    const offset = (page - 1) * limit
    const items = await CouponModel.list(limit, offset)
    return NextResponse.json({ coupons: items, page, limit })
  } catch (e) {
    console.error("admin coupons list error", e)
    return NextResponse.json({ error: "server_error" }, { status: 500 })
  }
})

// Create coupon
export const POST = requireRole("admin")(async (req) => {
  try {
    const body = await req.json().catch(() => null)
    const parsed = createCouponSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: "validation_error", details: parsed.error.flatten() }, { status: 400 })
    }

    // One-time coupon scenario: max_redemptions = 1
    const data = parsed.data
    const created = await CouponModel.create({
      code: data.code,
      applies_to_slug: data.applies_to_slug ?? null,
      percent_off: data.percent_off ?? null,
      amount_off_mad: data.amount_off_mad ?? null,
      max_redemptions: data.max_redemptions ?? null,
      redeem_by: data.redeem_by ?? null,
      active: data.active,
    })

    return NextResponse.json({ coupon: created })
  } catch (e: any) {
    console.error("admin coupons create error", e)
    return NextResponse.json({ error: "server_error", message: e?.message }, { status: 500 })
  }
})
