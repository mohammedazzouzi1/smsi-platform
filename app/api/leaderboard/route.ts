import { NextResponse } from "next/server"
import { requireAuth } from "@/lib/middleware/auth"
import { ResultModel } from "@/lib/models/Result"

export const GET = requireAuth(async () => {
  try {
    const top = await ResultModel.getLeaderboard(20)
    return NextResponse.json({ leaderboard: top })
  } catch (e) {
    console.error("Leaderboard API error", e)
    return NextResponse.json({ error: "Failed to load leaderboard" }, { status: 500 })
  }
})
