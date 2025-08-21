"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { BackButton } from "@/components/ui/back-button"
import {
  LineChart,
  Line,
  Area,
  AreaChart,
  Bar,
  BarChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from "recharts"

type Overview = {
  kpis: {
    usersTotal: number
    usersActifs5min: number
    usersActifs15min: number
    sessions24h: number
    modulesCompleted24h: number
    errors24h: number
    roleBreakdown: { admin: number; user: number }
  }
  series: Array<{ t: string; completions: number }>
  modules7d: Array<{ name: string; value: number }>
  traffic: { traffic7d: Array<{ date: string; count: number }>; traffic30d: Array<{ date: string; count: number }> }
  logs: Array<{ created_at: string; user_email?: string; action: string; resource: string; details: any }>
}

export default function AdminAnalyticsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [data, setData] = useState<Overview | null>(null)
  const [filter, setFilter] = useState("")
  const esRef = useRef<EventSource | null>(null)

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (!userData) {
      router.push("/login")
      return
    }

    const parsed = JSON.parse(userData)
    if (parsed.role !== "admin") {
      router.push("/dashboard")
      return
    }

    fetchOverview()
    setupSSE()
    const poll = setInterval(fetchOverview, 30_000) // Fallback polling
    return () => {
      clearInterval(poll)
      if (esRef.current) esRef.current.close()
    }
  }, [router])

  async function fetchOverview() {
    try {
      const response = await fetch("/api/admin/analytics/overview", { cache: "no-store" })
      if (!response.ok) throw new Error("Failed to fetch analytics")
      const json = (await response.json()) as Overview
      setData(json)
    } catch (e) {
      setError("Failed to load analytics")
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  function setupSSE() {
    try {
      const es = new EventSource("/api/admin/analytics/stream")
      esRef.current = es
      es.addEventListener("kpi", (ev) => {
        try {
          const patch = JSON.parse((ev as MessageEvent).data)
          setData((prev) =>
            prev
              ? { ...prev, kpis: { ...prev.kpis, ...patch } as any }
              : prev,
          )
        } catch {}
      })
      es.addEventListener("series", (ev) => {
        try {
          const payload = JSON.parse((ev as MessageEvent).data)
          setData((prev) => {
            if (!prev) return prev
            if (payload?.type === "replace" && Array.isArray(payload.data)) {
              return { ...prev, series: payload.data as any }
            }
            // backward compat: append point
            return { ...prev, series: [...prev.series, payload].slice(-200) }
          })
        } catch {}
      })
      es.addEventListener("modules7d", (ev) => {
        try {
          const arr = JSON.parse((ev as MessageEvent).data)
          if (!Array.isArray(arr)) return
          setData((prev) => (prev ? { ...prev, modules7d: arr } : prev))
        } catch {}
      })
      es.addEventListener("traffic", (ev) => {
        try {
          const obj = JSON.parse((ev as MessageEvent).data)
          if (!obj) return
          setData((prev) => (prev ? { ...prev, traffic: obj } : prev))
        } catch {}
      })
      es.onerror = () => {
        // Let polling take over
        es.close()
      }
    } catch (e) {
      // Ignore
      console.warn("SSE unsupported in this context")
    }
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-950 text-gray-200">Loading…</div>
  }

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-6">
      <div className="container mx-auto space-y-6">
        <BackButton className="mb-2" />
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Analytics (Admin)</h1>
          <div className="flex gap-2">
            <button
              className="px-3 py-2 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-sm"
              onClick={() => window.open("/api/admin/analytics/export/pdf", "_blank")}
            >
              Export PDF
            </button>
            <button
              className="px-3 py-2 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-sm"
              onClick={() => window.open("/api/admin/analytics/export/xlsx", "_blank")}
            >
              Export Excel
            </button>
          </div>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {data ? (
          <>
            <div className="grid md:grid-cols-4 gap-6">
              <KpiCard title="Users total" value={data.kpis.usersTotal} />
              <KpiCard title="Actifs (5 min)" value={data.kpis.usersActifs5min} />
              <KpiCard title="Actifs (15 min)" value={data.kpis.usersActifs15min} />
              <KpiCard title="Sessions 24h" value={data.kpis.sessions24h} />
              <KpiCard title="Modules 24h" value={data.kpis.modulesCompleted24h} />
              <KpiCard title="Erreurs 24h" value={data.kpis.errors24h} />
              <KpiCard title="Admins" value={data.kpis.roleBreakdown.admin} />
              <KpiCard title="Users" value={data.kpis.roleBreakdown.user} />
            </div>

            <div className="grid xl:grid-cols-2 gap-6">
              <ChartCard title="Actifs (série)" subtitle="Completions per hour (MVP)">
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart data={data.series} margin={{ left: 8, right: 8, top: 8, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#232323" />
                    <XAxis dataKey="t" tick={false} stroke="#888" />
                    <YAxis stroke="#888" />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="completions" stroke="#60a5fa" dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard title="Modules (bar)" subtitle="Complétions sur 7 jours">
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={data.modules7d}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#232323" />
                    <XAxis dataKey="name" stroke="#888" interval={0} angle={-20} height={50} textAnchor="end" />
                    <YAxis stroke="#888" />
                    <Tooltip />
                    <Bar dataKey="value" fill="#34d399" />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard title="Trafic (area)" subtitle="J-7 (top) et J-30 (bottom)">
                <ResponsiveContainer width="100%" height={260}>
                  <AreaChart data={data.traffic.traffic7d.map((x) => ({ name: x.date, value: x.count }))}>
                    <defs>
                      <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#232323" />
                    <XAxis dataKey="name" stroke="#888" />
                    <YAxis stroke="#888" />
                    <Tooltip />
                    <Area type="monotone" dataKey="value" stroke="#6366f1" fillOpacity={1} fill="url(#grad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard title="Rôles (donut)" subtitle="Admins vs Users">
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Tooltip />
                    <Pie
                      data={useMemo(
                        () => [
                          { name: "Admin", value: data.kpis.roleBreakdown.admin },
                          { name: "User", value: data.kpis.roleBreakdown.user },
                        ],
                        [data.kpis.roleBreakdown],
                      )}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      <Cell fill="#f59e0b" />
                      <Cell fill="#3b82f6" />
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </ChartCard>
            </div>

            <Card className="bg-gray-900 border-gray-800">
              <CardHeader>
                <CardTitle>Logs</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-3">
                  <input
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    placeholder="Filtrer par action/ressource…"
                    className="w-full px-3 py-2 rounded bg-gray-800 border border-gray-700 outline-none"
                  />
                </div>
                <div className="overflow-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-gray-400">
                        <th className="py-2 pr-4">Time</th>
                        <th className="py-2 pr-4">User</th>
                        <th className="py-2 pr-4">Action</th>
                        <th className="py-2 pr-4">Resource</th>
                        <th className="py-2 pr-4">Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(data.logs || [])
                        .filter((l) =>
                          !filter
                            ? true
                            : [l.action, l.resource].join(" ").toLowerCase().includes(filter.toLowerCase()),
                        )
                        .slice(0, 100)
                        .map((l, idx) => (
                          <tr key={idx} className="border-t border-gray-800">
                            <td className="py-2 pr-4">{new Date(l.created_at).toLocaleString()}</td>
                            <td className="py-2 pr-4">{l.user_email || "—"}</td>
                            <td className="py-2 pr-4">{l.action}</td>
                            <td className="py-2 pr-4">{l.resource}</td>
                            <td className="py-2 pr-4 max-w-[320px] truncate">{shortJson(l.details)}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </>
        ) : (
          <Card className="bg-gray-900 border-gray-800">
            <CardContent className="p-6">No analytics available.</CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

function KpiCard({ title, value }: { title: string; value: number }) {
  return (
    <Card className="bg-gray-900 border-gray-800">
      <CardHeader>
        <CardTitle className="text-gray-300 text-sm">{title}</CardTitle>
      </CardHeader>
      <CardContent className="text-3xl font-semibold">{value ?? 0}</CardContent>
    </Card>
  )
}

function ChartCard({ title, subtitle, children }: { title: string; subtitle?: string; children: any }) {
  return (
    <Card className="bg-gray-900 border-gray-800">
      <CardHeader>
        <CardTitle className="text-gray-200 text-base">{title}</CardTitle>
        {subtitle && <div className="text-gray-500 text-xs -mt-2">{subtitle}</div>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

function shortJson(v: any) {
  try {
    const s = typeof v === "string" ? v : JSON.stringify(v)
    return s.length > 120 ? s.slice(0, 120) + "…" : s
  } catch {
    return "—"
  }
}

const barPlaceholder = [
  { name: "M1", value: 12 },
  { name: "M2", value: 19 },
  { name: "M3", value: 7 },
  { name: "M4", value: 15 },
]

const areaPlaceholder = [
  { name: "00h", value: 10 },
  { name: "06h", value: 14 },
  { name: "12h", value: 9 },
  { name: "18h", value: 17 },
]
