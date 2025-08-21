import { NextResponse } from "next/server"
import { requireAuth } from "@/lib/middleware/auth"
import { FeedbackModel } from "@/lib/models/Feedback"

export const POST = requireAuth(async (req, { params }: { params: { id: string } }) => {
  try {
    // @ts-ignore - added by requireAuth
    const user = req.user!
    const moduleId = Number(params.id)
    const body = await req.json()
    const rating = Number(body?.rating)
    const comment = typeof body?.comment === "string" ? body.comment : undefined

    if (!moduleId || Number.isNaN(moduleId)) {
      return NextResponse.json({ error: "Invalid module id" }, { status: 400 })
    }
    if (!rating || rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Rating must be between 1 and 5" }, { status: 400 })
    }

    await FeedbackModel.createOrUpdate(user.userId, moduleId, rating, comment)

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error("Feedback submit error:", error)
    return NextResponse.json({ error: "Failed to submit feedback" }, { status: 500 })
  }
})
