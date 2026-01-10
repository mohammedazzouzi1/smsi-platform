import { NextResponse } from "next/server"
import { requireAuth } from "@/lib/middleware/auth"
import { SubscriptionModel } from "@/lib/models/Subscription"
import { PlanModel } from "@/lib/models/Plan"

export const runtime = "nodejs"

export const GET = requireAuth(async (req) => {
  try {
    const userId = req.user!.userId
    const sub = await SubscriptionModel.getByUserId(userId)
    const plans = await PlanModel.findActive()

    let days_left: number | null = null
    let eligible_for_trial = false
    if (sub) {
      if (sub.trial_end) {
        const end = new Date(sub.trial_end)
        const now = new Date()
        const diff = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
        days_left = isNaN(diff) ? null : Math.max(diff, 0)
      }
      // eligible if not marked as used and not currently trialing
      eligible_for_trial = !sub.trial_used && sub.status !== "trialing"
    } else {
      // no subscription yet => eligible for trial
      eligible_for_trial = true
    }

    return NextResponse.json({ subscription: sub, plans, days_left, eligible_for_trial })
  } catch (e: any) {
    console.error("subscriptions/me error", e)
    return NextResponse.json({ error: "server_error", message: e?.message }, { status: 500 })
  }
})
