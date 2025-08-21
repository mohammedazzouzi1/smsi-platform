import { NextResponse, type NextRequest } from "next/server"
import { executeQuery, executeQuerySingle } from "@/lib/database"

// Admin KPIs snapshot (MVP: simple aggregates; refine later)
export async function GET(request: NextRequest) {
  try {
    // Basic auth check is enforced by middleware.ts (admin routes)
    // Minimal KPIs; adjust queries to match your schema as needed

    // Total users
    const users = await executeQuerySingle<any>("SELECT COUNT(*) as c FROM users")

    // Sessions 24h (approximate: count results in last 24h)
    const sessions24h = await executeQuerySingle<any>(
      "SELECT COUNT(*) as c FROM results WHERE completed_at >= DATE_SUB(NOW(), INTERVAL 1 DAY)",
    )

    // Modules completed 24h (same proxy for MVP)
    const modulesCompleted24h = sessions24h

    // Errors 24h (MVP: if you log errors in audit_logs with action LIKE 'error%')
    const errors24h = await executeQuerySingle<any>(
      "SELECT COUNT(*) as c FROM audit_logs WHERE action LIKE 'error%' AND created_at >= DATE_SUB(NOW(), INTERVAL 1 DAY)",
    )

    // Role breakdown
    const roleBreakdown = await Promise.all([
      executeQuerySingle<any>("SELECT COUNT(*) as c FROM users WHERE role='admin'"),
      executeQuerySingle<any>("SELECT COUNT(*) as c FROM users WHERE role='user'"),
    ])

    // Active users 5/15 min from sessions heartbeat
    const [act5, act15] = await Promise.all([
      executeQuerySingle<any>(
        "SELECT COUNT(DISTINCT user_id) as c FROM sessions WHERE last_seen >= DATE_SUB(NOW(), INTERVAL 5 MINUTE)",
      ),
      executeQuerySingle<any>(
        "SELECT COUNT(DISTINCT user_id) as c FROM sessions WHERE last_seen >= DATE_SUB(NOW(), INTERVAL 15 MINUTE)",
      ),
    ])

    // Time series: hourly completions last 24h via GROUP BY
    const seriesRows = await executeQuery<any>(
      `SELECT DATE_FORMAT(DATE_FORMAT(completed_at, '%Y-%m-%d %H:00:00'), '%Y-%m-%d %H:00') as t, COUNT(*) as completions
       FROM results
       WHERE completed_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
       GROUP BY 1
       ORDER BY 1 ASC`,
    )
    const series = seriesRows.map((r) => ({ t: r.t, completions: Number(r.completions) || 0 }))

    // Modules bar: completions per module for last 7 days
    const modules7d = await executeQuery<any>(
      `SELECT m.title as name, COUNT(r.id) as value
       FROM modules m
       LEFT JOIN results r ON r.module_id = m.id AND r.completed_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
       WHERE m.is_active = TRUE
       GROUP BY m.id, m.title
       HAVING value > 0
       ORDER BY value DESC, m.title ASC
       LIMIT 10`,
    )

    // Traffic area: daily counts for last 7 and 30 days
    const traffic7Rows = await executeQuery<any>(
      `SELECT DATE_FORMAT(DATE(completed_at), '%Y-%m-%d') as d, COUNT(*) as c
       FROM results
       WHERE completed_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
       GROUP BY 1
       ORDER BY 1 ASC`,
    )
    const traffic30Rows = await executeQuery<any>(
      `SELECT DATE_FORMAT(DATE(completed_at), '%Y-%m-%d') as d, COUNT(*) as c
       FROM results
       WHERE completed_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
       GROUP BY 1
       ORDER BY 1 ASC`,
    )

    // Latest logs for table (limit 200)
    const logs = await executeQuery<any>(
      `SELECT al.created_at, u.email as user_email, al.action, al.resource, al.details
       FROM audit_logs al
       LEFT JOIN users u ON al.user_id = u.id
       ORDER BY al.created_at DESC
       LIMIT 200`,
    )

    return NextResponse.json({
      kpis: {
        usersTotal: users?.c || 0,
        usersActifs5min: act5?.c || 0,
        usersActifs15min: act15?.c || 0,
        sessions24h: sessions24h?.c || 0,
        modulesCompleted24h: modulesCompleted24h?.c || 0,
        errors24h: errors24h?.c || 0,
        roleBreakdown: { admin: roleBreakdown[0]?.c || 0, user: roleBreakdown[1]?.c || 0 },
      },
      series,
      modules7d,
      traffic: {
        traffic7d: traffic7Rows.map((r) => ({ date: r.d, count: Number(r.c) || 0 })),
        traffic30d: traffic30Rows.map((r) => ({ date: r.d, count: Number(r.c) || 0 })),
      },
      logs: logs.map((l) => ({
        ...l,
        details: (() => {
          try {
            return typeof l.details === "string" ? JSON.parse(l.details) : l.details
          } catch {
            return l.details
          }
        })(),
      })),
    })
  } catch (e) {
    console.error("overview error", e)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
