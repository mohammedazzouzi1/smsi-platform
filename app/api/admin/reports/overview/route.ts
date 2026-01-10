import { NextResponse } from "next/server"
import { requireRole } from "@/lib/middleware/auth"
import { UserModel } from "@/lib/models/User"
import { ModuleModel } from "@/lib/models/Module"

export const runtime = "nodejs"

export const GET = requireRole("admin")(async (req) => {
  try {
    const url = new URL(req.url)
    const from = url.searchParams.get("from")
    const to = url.searchParams.get("to")
    const format = (url.searchParams.get("format") || "csv").toLowerCase()

    // Overview report is aggregate and not time-bounded in current models.
    // We return global stats; 'from'/'to' are accepted but not applied.
    const userStats = await UserModel.getStats()
    const modStats = await ModuleModel.getStats()

    const rows: string[] = []
    rows.push(["metric", "value"].join(","))
    rows.push(["users_total", String(userStats.total)].join(","))
    rows.push(["users_admins", String(userStats.admins)].join(","))
    rows.push(["users_regular", String(userStats.users)].join(","))
    rows.push(["modules_total", String(modStats.total)].join(","))
    rows.push(["modules_active", String(modStats.active)].join(","))
    rows.push(["modules_beginner", String(modStats.beginner)].join(","))
    rows.push(["modules_intermediate", String(modStats.intermediate)].join(","))
    rows.push(["modules_advanced", String(modStats.advanced)].join(","))

    const csv = rows.join("\r\n") + "\r\n"

    // Serve CSV; if format=xlsx, set headers so Excel opens it (still CSV for now)
    const isXlsx = format === "xlsx"
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": isXlsx ? "application/vnd.ms-excel; charset=utf-8" : "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename=overview-report.${isXlsx ? "xlsx" : "csv"}`,
      },
    })
  } catch (e: any) {
    console.error("admin overview report error", e)
    return NextResponse.json({ error: "server_error", message: e?.message }, { status: 500 })
  }
})
