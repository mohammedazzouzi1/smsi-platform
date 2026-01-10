import { NextResponse } from "next/server"
import { PlanModel } from "@/lib/models/Plan"
import { CouponModel } from "@/lib/models/Coupon"

export const runtime = "nodejs"

export const GET = async (req: Request) => {
  try {
    const url = new URL(req.url)
    const couponCode = url.searchParams.get("couponCode")?.trim()
    const plans = await PlanModel.findActive()

    if (!couponCode) {
      return NextResponse.json({ plans })
    }

    const coupon = await CouponModel.findByCode(couponCode)
    if (!coupon) {
      return NextResponse.json({ plans, coupon: { valid: false, reason: "not_found" } })
    }

    // Map plans with effective price if applicable
    const mapped = await Promise.all(
      plans.map(async (p) => {
        const v = await CouponModel.validate(coupon, p.slug)
        if (!v.ok) return { ...p, effective_price_mad: Number(p.price_mad) }
        const { effective } = CouponModel.computePriceMAD(p.price_mad, coupon)
        return { ...p, effective_price_mad: effective }
      }),
    )

    return NextResponse.json({ plans: mapped, coupon: { valid: true, code: coupon.code } })
  } catch (e) {
    console.error("plans list error", e)
    // Safe fallback so the UI can still render
    return NextResponse.json({ plans: [], fallback: true })
  }
}
