import { NextResponse, type NextRequest } from "next/server"
import { requireRole } from "@/lib/middleware/auth"
import { executeQuerySingle, executeQuery } from "@/lib/database"

export const runtime = "nodejs"

async function safeCount(sql: string, params: any[] = [], fallback = 0): Promise<number> {
  try {
    const r = await executeQuerySingle<{ c: number }>(sql, params)
    return Number(r?.c) || 0
  } catch (e) {
    console.warn("analytics/overview safeCount fallback", sql, e)
    return fallback
  }
}

async function safeSeries(sql: string, params: any[] = []): Promise<any[]> {
  try {
    const rows = await executeQuery<any>(sql, params)
    return Array.isArray(rows) ? rows : []
  } catch (e) {
    console.warn("analytics/overview safeSeries fallback", sql, e)
    return []
  }
}

export const GET = requireRole<'GET'>("admin")(async (req: NextRequest) => {
  try {
    const url = new URL(req.url)
    const from = url.searchParams.get("from")
    const to = url.searchParams.get("to")

    const whereParts: string[] = []
    const params: any[] = []
    if (from) { whereParts.push("r.completed_at >= ?"); params.push(new Date(from)) }
    if (to) { whereParts.push("r.completed_at <= ?"); params.push(new Date(to)) }
    const where = whereParts.length ? `WHERE ${whereParts.join(" AND ")}` : ""

    // KPIs (wrapped)
    const users = await safeCount("SELECT COUNT(*) c FROM users")
    const modules = await safeCount("SELECT COUNT(*) c FROM modules")
    const attempts = await safeCount(`SELECT COUNT(*) c FROM results r ${where}`, params)
    const passed = await safeCount(
      `SELECT COUNT(*) c FROM results r WHERE r.passed = 1 ${whereParts.length ? `AND ${whereParts.join(" AND ")}` : ""}`,
      params,
    )

    const kpis = {
      users,
      modules,
      attempts,
      passed,
      pass_rate: attempts > 0 ? (passed / attempts) * 100 : 0,
    }

    // Series per day (defensive)
    const series = await safeSeries(
      `SELECT DATE(r.completed_at) as d, COUNT(*) as attempts, SUM(CASE WHEN r.passed = 1 THEN 1 ELSE 0 END) as passed
       FROM results r
       ${where}
       GROUP BY DATE(r.completed_at)
       ORDER BY d ASC`,
      params,
    )

    return NextResponse.json({ kpis, series, period: { from: from || null, to: to || null } })
  } catch (e: any) {
    console.error("admin/analytics/overview error", e)
    // Final safety: still return empty payload to avoid UI crash
    return NextResponse.json({ kpis: { users: 0, modules: 0, attempts: 0, passed: 0, pass_rate: 0 }, series: [], period: { from: null, to: null } })
  }
})
