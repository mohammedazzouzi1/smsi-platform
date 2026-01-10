import { NextResponse } from "next/server"
import { requireAuth } from "@/lib/middleware/auth"
import { SubscriptionModel } from "@/lib/models/Subscription"
import { InvitationModel } from "@/lib/models/Invitation"

export const runtime = "nodejs"

// List invitations for owner's latest subscription
export const GET = requireAuth(async (req) => {
  try {
    const ownerId = req.user!.userId
    const subId = await SubscriptionModel.getLatestSubscriptionId(ownerId)
    if (!subId) return NextResponse.json({ invitations: [] })
    const items = await InvitationModel.listBySubscription(subId)
    return NextResponse.json({ invitations: items })
  } catch (e: any) {
    console.error("invitations list error", e)
    return NextResponse.json({ error: "server_error" }, { status: 500 })
  }
})

// Create invitation for owner's latest subscription
export const POST = requireAuth(async (req) => {
  try {
    const ownerId = req.user!.userId
    const body = await req.json().catch(() => null)
    const email = body?.email && typeof body.email === "string" ? body.email.trim() : ""
    if (!email) return NextResponse.json({ error: "invalid_email" }, { status: 400 })

    const subId = await SubscriptionModel.getLatestSubscriptionId(ownerId)
    if (!subId) return NextResponse.json({ error: "no_subscription" }, { status: 400 })

    const hasCap = await SubscriptionModel.hasCapacity(subId)
    if (!hasCap) return NextResponse.json({ error: "no_capacity" }, { status: 400 })

    const inv = await InvitationModel.create(subId, email, 7)
    // TODO: send email with inv.token using your notifier
    return NextResponse.json({ invitation: inv })
  } catch (e: any) {
    console.error("invitation create error", e)
    return NextResponse.json({ error: "server_error" }, { status: 500 })
  }
})
