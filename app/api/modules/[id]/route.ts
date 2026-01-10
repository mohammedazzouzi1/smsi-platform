// API route for individual module details
import { NextResponse } from "next/server"
import { ModuleModel } from "@/lib/models/Module"
import { requireAuth } from "@/lib/middleware/auth"
import { SubscriptionModel } from "@/lib/models/Subscription"

export const GET = requireAuth(async (request, { params }: { params: { id: string } }) => {
  try {
    const moduleId = Number.parseInt(params.id)

    if (isNaN(moduleId)) {
      return NextResponse.json({ error: "Invalid module ID" }, { status: 400 })
    }

    const module = await ModuleModel.findById(moduleId)

    if (!module) {
      return NextResponse.json({ error: "Module not found" }, { status: 404 })
    }

    // Server-side gating for pro-tier modules
    if ((module as any).tier === "pro") {
      const userId = request.user!.userId
      const sub = await SubscriptionModel.getByUserId(userId)
      const now = new Date()
      const isTrialing = sub?.status === "trialing"
      const trialValid = isTrialing && sub?.trial_end ? new Date(sub.trial_end) > now : false
      const planSlug = sub?.plan?.slug as "free" | "plus" | "pro" | undefined
      const hasPaidPlan = planSlug === "plus" || planSlug === "pro"

      let hasMembershipAccess = false
      if (!(hasPaidPlan || trialValid)) {
        const member = await SubscriptionModel.getMembershipAccess(userId)
        if (member) {
          const mHasPaid = member.plan_slug === "plus" || member.plan_slug === "pro"
          const mTrialValid = member.status === "trialing" && member.trial_end ? new Date(member.trial_end) > now : false
          hasMembershipAccess = mHasPaid || mTrialValid
        }
      }

      if (!(hasPaidPlan || trialValid || hasMembershipAccess)) {
        return NextResponse.json({ error: "forbidden_pro_content" }, { status: 403 })
      }
    }

    return NextResponse.json({ module })
  } catch (error) {
    console.error("Get module error:", error)
    return NextResponse.json({ error: "Failed to fetch module" }, { status: 500 })
  }
})
