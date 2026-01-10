import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/middleware/auth"
import { executeQuery, executeQuerySingle } from "@/lib/database"

export const runtime = "nodejs"

// GET /api/admin/analytics
export const GET = requireRole<'GET'>("admin")(async (_req: NextRequest) => {
  try {
    const url = new URL(_req.url)
    const from = url.searchParams.get("from")
    const to = url.searchParams.get("to")

    // Build WHERE clause for results period filtering
    const whereParts: string[] = []
    const params: any[] = []
    if (from) {
      whereParts.push("r.completed_at >= ?")
      params.push(new Date(from))
    }
    if (to) {
      whereParts.push("r.completed_at <= ?")
      params.push(new Date(to))
    }
    const whereResults = whereParts.length ? `WHERE ${whereParts.join(" AND ")}` : ""
    const andResults = whereParts.length ? `AND ${whereParts.join(" AND ")}` : ""

    // Overview
    const usersTotal = (await executeQuerySingle<{ c: number }>("SELECT COUNT(*) AS c FROM users"))?.c ?? 0
    const modulesTotal = (await executeQuerySingle<{ c: number }>("SELECT COUNT(*) AS c FROM modules"))?.c ?? 0

    // results-based totals with optional period filter
    const attemptsTotal = (await executeQuerySingle<{ c: number }>(
      `SELECT COUNT(*) AS c FROM results r ${whereResults}`,
      params,
    ))?.c ?? 0
    const passedTotal = (await executeQuerySingle<{ c: number }>(
      `SELECT COUNT(*) AS c FROM results r WHERE r.passed = 1 ${andResults ? ` ${andResults.replace('WHERE', '')}` : ''}`,
      params,
    ))?.c ?? 0
    const overallPassRate = usersTotal > 0 && attemptsTotal > 0 ? (passedTotal / attemptsTotal) * 100 : 0

    // Users breakdown
    const admins = (await executeQuerySingle<{ c: number }>("SELECT COUNT(*) AS c FROM users WHERE role = 'admin'"))?.c ?? 0
    const regular = usersTotal - admins

    // Modules breakdown (global)
    const active = (await executeQuerySingle<{ c: number }>("SELECT COUNT(*) AS c FROM modules WHERE is_active = 1"))?.c ?? 0
    const beginner = (await executeQuerySingle<{ c: number }>("SELECT COUNT(*) AS c FROM modules WHERE difficulty_level = 'beginner'"))?.c ?? 0
    const intermediate = (await executeQuerySingle<{ c: number }>("SELECT COUNT(*) AS c FROM modules WHERE difficulty_level = 'intermediate'"))?.c ?? 0
    const advanced = (await executeQuerySingle<{ c: number }>("SELECT COUNT(*) AS c FROM modules WHERE difficulty_level = 'advanced'"))?.c ?? 0

    // Performance and module completion summary (top modules) within period
    const perf = await executeQuery<{
      id: number
      title: string
      difficulty_level: string
      total_attempts: number
      passed_attempts: number
    }>(
      `SELECT m.id, m.title, m.difficulty_level,
              COUNT(r.id) AS total_attempts,
              SUM(CASE WHEN r.passed = 1 THEN 1 ELSE 0 END) AS passed_attempts
       FROM modules m
       LEFT JOIN results r ON r.module_id = m.id
       ${whereResults}
       GROUP BY m.id, m.title, m.difficulty_level
       ORDER BY total_attempts DESC
       LIMIT 20`,
      params,
    )

    // Leaderboard (users with highest completions) within period
    const leaderboard = await executeQuery<{
      email: string
      name: string
      completed_modules: number
      passed_modules: number
      average_score: number | null
    }>(
      `SELECT u.email, u.name,
              SUM(CASE WHEN r.passed = 1 THEN 1 ELSE 0 END) AS passed_modules,
              COUNT(r.id) AS completed_modules,
              AVG(r.score) AS average_score
       FROM users u
       LEFT JOIN results r ON r.user_id = u.id
       ${whereResults}
       GROUP BY u.id
       ORDER BY passed_modules DESC, average_score DESC
       LIMIT 20`,
      params,
    )

    return NextResponse.json({
      analytics: {
        overview: {
          total_users: usersTotal,
          total_modules: modulesTotal,
          total_attempts: attemptsTotal,
          overall_pass_rate: Number.isFinite(overallPassRate) ? overallPassRate : 0,
        },
        users: {
          total: usersTotal,
          admins,
          regular_users: regular,
        },
        modules: {
          total: modulesTotal,
          active,
          by_difficulty: { beginner, intermediate, advanced },
        },
        performance: {
          total_attempts: attemptsTotal,
          total_passed: passedTotal,
          pass_rate: attemptsTotal > 0 ? (passedTotal / attemptsTotal) * 100 : 0,
          module_completion: perf,
        },
        leaderboard,
        period: { from: from || null, to: to || null },
      },
    })
  } catch (e: any) {
    console.error("admin/analytics error", e)
    return NextResponse.json({ error: "server_error", message: e?.message }, { status: 500 })
  }
})
