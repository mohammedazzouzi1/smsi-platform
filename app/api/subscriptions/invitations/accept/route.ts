import { NextResponse } from "next/server"
import { requireAuth } from "@/lib/middleware/auth"
import { InvitationModel } from "@/lib/models/Invitation"
import { SubscriptionModel } from "@/lib/models/Subscription"

export const runtime = "nodejs"

export const POST = requireAuth(async (req) => {
  try {
    const body = await req.json().catch(() => null)
    const token = typeof body?.token === "string" ? body.token.trim() : ""
    if (!token) return NextResponse.json({ error: "invalid_token" }, { status: 400 })

    const inv = await InvitationModel.findByToken(token)
    if (!inv) return NextResponse.json({ error: "not_found" }, { status: 404 })
    if (InvitationModel.isExpired(inv)) return NextResponse.json({ error: "expired" }, { status: 400 })
    if (inv.status === "accepted") return NextResponse.json({ error: "already_accepted" }, { status: 400 })

    const hasCap = await SubscriptionModel.hasCapacity(inv.subscription_id)
    if (!hasCap) return NextResponse.json({ error: "no_capacity" }, { status: 400 })

    await SubscriptionModel.addMember(inv.subscription_id, req.user!.userId)
    await InvitationModel.markAccepted(inv.id)

    return NextResponse.json({ ok: true })
  } catch (e: any) {
    console.error("invitation accept error", e)
    return NextResponse.json({ error: "server_error" }, { status: 500 })
  }
})
