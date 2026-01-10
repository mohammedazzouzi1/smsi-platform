import { NextResponse } from "next/server"
import { requireRole } from "@/lib/middleware/auth"
import { executeQuery } from "@/lib/database"

export const runtime = "nodejs"

export const GET = requireRole("admin")(async () => {
  try {
    const rows = await executeQuery<any>(
      `SELECT 
         m.id as module_id, m.title, m.difficulty_level,
         COUNT(r.id) as attempts,
         SUM(CASE WHEN r.passed = 1 THEN 1 ELSE 0 END) as passed
       FROM modules m
       LEFT JOIN results r ON r.module_id = m.id
       WHERE m.is_active = 1
       GROUP BY m.id, m.title, m.difficulty_level
       ORDER BY attempts DESC, m.id ASC`
    )

    const header = [
      "module_id","title","difficulty","attempts","passed","pass_rate"
    ]

    const lines: string[] = []
    lines.push(header.join(","))
    for (const r of rows) {
      const attempts = Number(r.attempts) || 0
      const passed = Number(r.passed) || 0
      const rate = attempts > 0 ? ((passed / attempts) * 100).toFixed(1) : "0.0"
      const values = [
        r.module_id,
        safe(r.title),
        r.difficulty_level,
        attempts,
        passed,
        rate,
      ]
      lines.push(values.map(v => String(v).replaceAll('"','""')).join(","))
    }

    const csv = lines.join("\r\n") + "\r\n"
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename=modules-performance.csv`,
      },
    })
  } catch (e: any) {
    console.error("admin modules-performance report error", e)
    return NextResponse.json({ error: "server_error", message: e?.message }, { status: 500 })
  }
})

function safe(s: any): string {
  if (s == null) return ""
  const str = String(s)
  return /[,\n\r]/.test(str) ? `"${str.replaceAll('"','""')}"` : str
}
