import { NextResponse, type NextRequest } from "next/server"
import { executeQuery } from "@/lib/database"
import { extractTokenFromHeader } from "@/lib/auth-helpers"
import { verifyJwtHS256 } from "@/lib/edge-jwt"

export const runtime = "nodejs"

export async function POST(request: NextRequest) {
  try {
    const cookieToken = request.cookies.get("auth-token")?.value || null
    const headerToken = extractTokenFromHeader(request.headers.get("authorization"))
    const token = cookieToken || headerToken
    const secret = process.env.JWT_SECRET || "your-super-secret-jwt-key-change-in-production"
    const payload = token ? await verifyJwtHS256(token, secret) : null
    if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const userId = Number(payload.userId)
    if (!Number.isFinite(userId)) return NextResponse.json({ error: "Invalid user" }, { status: 400 })

    const ua = request.headers.get("user-agent") || null
    const ip = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || ""

    // Upsert session heartbeat (unique on user_id)
    await executeQuery(
      `INSERT INTO sessions (user_id, last_seen, user_agent, ip_address)
       VALUES (?, NOW(), ?, ?)
       ON DUPLICATE KEY UPDATE last_seen = NOW(), user_agent = VALUES(user_agent), ip_address = VALUES(ip_address)`,
      [userId, ua, ip],
    )

    return new NextResponse(null, { status: 204 })
  } catch (e) {
    console.error("heartbeat error", e)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
