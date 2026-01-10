import { NextResponse } from "next/server"
import { requireRole } from "@/lib/middleware/auth"
import { executeQuery, executeQuerySingle } from "@/lib/database"

interface FeedbackRow {
  id: number
  rating: number
  comment: string | null
  created_at: string
  user_id: number
  email: string
  module_id: number
  module_title: string
}

export const GET = requireRole("admin")(async (req) => {
  try {
    const { searchParams } = new URL(req.url)
    const page = Math.max(1, Number(searchParams.get("page") || 1))
    const pageSize = Math.min(100, Math.max(5, Number(searchParams.get("pageSize") || 20)))
    const q = (searchParams.get("q") || "").trim()
    const moduleId = Number(searchParams.get("moduleId") || 0)
    const userId = Number(searchParams.get("userId") || 0)

    const where: string[] = []
    const params: any[] = []

    if (q) {
      where.push("(u.email LIKE ? OR m.title LIKE ? OR mf.comment LIKE ?)")
      params.push(`%${q}%`, `%${q}%`, `%${q}%`)
    }
    if (moduleId) {
      where.push("mf.module_id = ?")
      params.push(moduleId)
    }
    if (userId) {
      where.push("mf.user_id = ?")
      params.push(userId)
    }

    const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : ""

    const countRow = await executeQuerySingle<{ total: number }>(
      `SELECT COUNT(*) as total
       FROM module_feedback mf
       JOIN users u ON u.id = mf.user_id
       JOIN modules m ON m.id = mf.module_id
       ${whereSql}`,
      params,
    )
    const total = countRow?.total || 0

    const items = await executeQuery<FeedbackRow>(
      `SELECT 
        mf.id, mf.rating, mf.comment, mf.created_at,
        u.id as user_id, u.email,
        m.id as module_id, m.title as module_title
       FROM module_feedback mf
       JOIN users u ON u.id = mf.user_id
       JOIN modules m ON m.id = mf.module_id
       ${whereSql}
       ORDER BY mf.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, pageSize, (page - 1) * pageSize],
    )

    return NextResponse.json({ items, page, pageSize, total })
  } catch (error) {
    console.error("Admin feedback list error:", error)
    return NextResponse.json({ error: "Failed to fetch feedback" }, { status: 500 })
  }
})
