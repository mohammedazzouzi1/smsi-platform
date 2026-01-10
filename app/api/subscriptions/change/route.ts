import { NextResponse } from "next/server"
import { requireAuth } from "@/lib/middleware/auth"
import { PlanModel } from "@/lib/models/Plan"
import { SubscriptionModel } from "@/lib/models/Subscription"
import { CouponModel } from "@/lib/models/Coupon"

export const runtime = "nodejs"

const schema = {
  parse(body: any): { planSlug: string; interval?: "month" | "year"; startTrial?: boolean; seats?: number; couponCode?: string } | null {
    if (!body || typeof body.planSlug !== "string") return null
    const interval = body.interval === "year" ? "year" : "month"
    const startTrial = !!body.startTrial
    const seats = typeof body.seats === "number" && body.seats > 0 ? Math.floor(body.seats) : undefined
    const couponCode = typeof body.couponCode === "string" ? body.couponCode.trim() : undefined
    return { planSlug: body.planSlug, interval, startTrial, seats, couponCode }
  },
}

export const POST = requireAuth(async (req) => {
  try {
    const body = await req.json().catch(() => null)
    const parsed = schema.parse(body)
    if (!parsed) return NextResponse.json({ error: "invalid_body" }, { status: 400 })

    const plan = await PlanModel.findBySlug(parsed.planSlug)
    if (!plan) return NextResponse.json({ error: "plan_not_found" }, { status: 404 })

    let effective_price_mad: number | undefined = undefined

    // Apply coupon if present (informational)
    if (parsed.couponCode) {
      const coupon = await CouponModel.findByCode(parsed.couponCode)
      if (!coupon) {
        return NextResponse.json({ error: "coupon_not_found" }, { status: 400 })
      }
      const v = await CouponModel.validate(coupon, plan.slug)
      if (!v.ok) {
        return NextResponse.json({ error: `coupon_invalid_${v.reason}` }, { status: 400 })
      }
      const { effective } = CouponModel.computePriceMAD(plan.price_mad, coupon)
      effective_price_mad = effective
      // Note: Register redemption now; in a real billing integration, do it post-payment
      await CouponModel.registerRedemption(coupon.id, req.user!.userId, null)
    }

    // Trials: only allow for Pro plan
    if (parsed.startTrial && plan.slug === "pro") {
      try {
        await SubscriptionModel.startTrial(req.user!.userId, plan.id, 7)
      } catch (e: any) {
        if (String(e?.message) === "trial_already_used") {
          return NextResponse.json({ error: "trial_already_used" }, { status: 400 })
        }
        throw e
      }
    } else {
      await SubscriptionModel.setUserPlan(req.user!.userId, plan.id, parsed.interval!)
      // seats support would go here in future when we decide owner context
    }

    const updated = await SubscriptionModel.getByUserId(req.user!.userId)
    return NextResponse.json({ ok: true, subscription: updated, effective_price_mad })
  } catch (e: any) {
    console.error("subscriptions/change error", e)
    return NextResponse.json({ error: "server_error", message: e?.message }, { status: 500 })
  }
})
