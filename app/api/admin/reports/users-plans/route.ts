import { NextResponse } from "next/server"
import { requireRole } from "@/lib/middleware/auth"
import { executeQuery } from "@/lib/database"

export const runtime = "nodejs"

export const GET = requireRole("admin")(async (req) => {
  try {
    const url = new URL(req.url)
    const from = url.searchParams.get("from")
    const to = url.searchParams.get("to")
    const format = (url.searchParams.get("format") || "csv").toLowerCase()

    // Build optional WHERE for users created_at
    const where: string[] = []
    const params: any[] = []
    if (from) {
      where.push("u.created_at >= ?")
      params.push(new Date(from))
    }
    if (to) {
      where.push("u.created_at <= ?")
      params.push(new Date(to))
    }
    const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : ""

    // Latest subscription per user with plan slug and status
    const rows = await executeQuery<any>(
      `SELECT 
         u.id as user_id, u.name, u.email, u.role, u.created_at,
         s.status, s.trial_end,
         p.slug as plan_slug
       FROM users u
       ${whereSql}
       LEFT JOIN (
         SELECT s1.* FROM subscriptions s1
         JOIN (
           SELECT user_id, MAX(id) as max_id FROM subscriptions GROUP BY user_id
         ) m ON m.max_id = s1.id
       ) s ON s.user_id = u.id
       LEFT JOIN plans p ON p.id = s.plan_id
       ORDER BY u.created_at DESC`,
      params,
    )

    const header = [
      "user_id","name","email","role","plan_slug","status","trial_end","user_created_at"
    ]

    const lines: string[] = []
    lines.push(header.join(","))
    for (const r of rows) {
      const values = [
        r.user_id,
        safe(r.name),
        safe(r.email),
        r.role,
        r.plan_slug || "",
        r.status || "",
        r.trial_end ? new Date(r.trial_end).toISOString() : "",
        r.created_at ? new Date(r.created_at).toISOString() : "",
      ]
      lines.push(values.map((v) => String(v).replaceAll('"', '""')).join(","))
    }

    const csv = lines.join("\r\n") + "\r\n"
    const isXlsx = format === "xlsx"
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": isXlsx ? "application/vnd.ms-excel; charset=utf-8" : "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename=users-plans.${isXlsx ? "xlsx" : "csv"}`,
      },
    })
  } catch (e: any) {
    console.error("admin users-plans report error", e)
    return NextResponse.json({ error: "server_error", message: e?.message }, { status: 500 })
  }
})

function safe(s: any): string {
  if (s == null) return ""
  const str = String(s)
  // Wrap with quotes if contains comma
  return /[,\n\r]/.test(str) ? `"${str.replaceAll('"','""')}"` : str
}
