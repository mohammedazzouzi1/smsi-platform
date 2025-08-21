import { NextResponse } from "next/server"
import { requireAuth } from "@/lib/middleware/auth"
import { UserModel } from "@/lib/models/User"

export const GET = requireAuth(async (_req, { }: { params: {} }) => {
  // @ts-ignore - added by requireAuth
  const user = _req.user!
  const dbUser = await UserModel.findById(user.userId)
  if (!dbUser) return NextResponse.json({ error: "User not found" }, { status: 404 })

  const { password, ...safe } = dbUser as any
  return NextResponse.json({ user: safe })
})

export const PUT = requireAuth(async (req, { }: { params: {} }) => {
  // @ts-ignore
  const user = req.user!
  const body = await req.json()
  const { name, email, phone_number, avatar_url, leaderboard_opt_in } = body || {}

  await UserModel.updateProfile(user.userId, {
    name,
    email,
    phone_number,
    avatar_url,
    leaderboard_opt_in,
  })

  const updated = await UserModel.findById(user.userId)
  if (!updated) return NextResponse.json({ error: "User not found after update" }, { status: 404 })
  const { password, ...safe } = updated as any
  return NextResponse.json({ user: safe })
})
