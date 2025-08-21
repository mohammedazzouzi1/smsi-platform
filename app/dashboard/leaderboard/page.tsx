"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useI18n } from "@/lib/i18n"

interface Row {
  name: string
  email: string
  completed_modules: number
  passed_modules: number
  average_score: number
  total_time_spent: number
}

export default function LeaderboardPage() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Row[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/leaderboard", { cache: "no-store" })
        if (!res.ok) throw new Error("Failed to load leaderboard")
        const data = await res.json()
        setRows(data.leaderboard || [])
      } catch (e: any) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{t("leaderboard")}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("leaderboard")}</CardTitle>
          <CardDescription>{t("leaderboardDesc")}</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-sm text-muted-foreground">{t("loading") ?? "Loading..."}</div>
          ) : error ? (
            <div className="text-sm text-red-600">{error}</div>
          ) : rows.length === 0 ? (
            <div className="text-sm text-muted-foreground">{t("noData") ?? "No data"}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left border-b">
                    <th className="py-2 pr-3">#</th>
                    <th className="py-2 pr-3">{t("user")}</th>
                    <th className="py-2 pr-3">{t("modulesCompleted")}</th>
                    <th className="py-2 pr-3">{t("modulesPassed")}</th>
                    <th className="py-2 pr-3">{t("avgScore")}</th>
                    <th className="py-2 pr-3">{t("timeSpent")}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, idx) => (
                    <tr key={r.email + idx} className="border-b last:border-0">
                      <td className="py-2 pr-3 font-medium">{idx + 1}</td>
                      <td className="py-2 pr-3">{r.name}</td>
                      <td className="py-2 pr-3">{r.completed_modules}</td>
                      <td className="py-2 pr-3">{r.passed_modules}</td>
                      <td className="py-2 pr-3">{r.average_score?.toFixed(1)}%</td>
                      <td className="py-2 pr-3">{Math.round(r.total_time_spent)} min</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
