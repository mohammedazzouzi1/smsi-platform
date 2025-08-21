import { NextResponse, type NextRequest } from "next/server"
import ExcelJS from "exceljs"

export async function GET(_request: NextRequest) {
  try {
    const wb = new ExcelJS.Workbook()
    wb.creator = "SMSI Platform"
    wb.created = new Date()

    const sKpi = wb.addWorksheet("KPIs")
    sKpi.addRow(["KPI", "Value"]).font = { bold: true } as any
    sKpi.addRow(["Users total", "—"]) // Wire with overview later
    sKpi.addRow(["Users actifs (15 min)", "—"])
    sKpi.addRow(["Sessions 24h", "—"])
    sKpi.addRow(["Modules complétés 24h", "—"])
    sKpi.addRow(["Erreurs 24h", "—"])

    const sLogs = wb.addWorksheet("Logs")
    sLogs.addRow(["Time", "User", "Action", "Resource", "Details"]).font = { bold: true } as any

    const buf = await wb.xlsx.writeBuffer()
    return new NextResponse(buf, {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename=analytics.xlsx`,
      },
    })
  } catch (e) {
    console.error("export xlsx error", e)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
