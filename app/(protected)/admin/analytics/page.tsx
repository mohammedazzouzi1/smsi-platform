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

  const getAuthToken = () => {
    if (typeof window === "undefined") return null
    const keys = ["token", "auth-token", "authToken"]
    for (const k of keys) {
      const v = localStorage.getItem(k)
      if (v) return v
    }
    return null
  }

  const getCookie = (name: string) => {
    if (typeof document === "undefined") return null
    const match = document.cookie.match(new RegExp("(?:^|; )" + name.replace(/([.$?*|{}()\[\]\\/+^])/g, "\\$1") + "=([^;]*)"))
    return match ? decodeURIComponent(match[1]) : null
  }

  // Theme-aware chart colors from CSS variables
  const [chartColors, setChartColors] = useState({
    grid: "#e5e7eb",
    axis: "#6b7280",
    primary: "#3b82f6",
    success: "#10b981",
    warning: "#f59e0b",
  })
  useEffect(() => {
    try {
      const cs = getComputedStyle(document.documentElement)
      const get = (v: string, fallback: string) => cs.getPropertyValue(v).trim() || fallback
      setChartColors({
        grid: get("--border", chartColors.grid),
        axis: get("--muted-foreground", chartColors.axis),
        primary: get("--primary", chartColors.primary),
        success: get("--success", chartColors.success) || "#10b981",
        warning: get("--warning", chartColors.warning) || "#f59e0b",
      })
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Compute role breakdown data consistently on every render to avoid conditional hook usage
  const roleData = useMemo(() => {
    const admin = data?.kpis?.roleBreakdown?.admin ?? 0
    const user = data?.kpis?.roleBreakdown?.user ?? 0
    return [
      { name: "Admin", value: admin },
      { name: "User", value: user },
    ]
  }, [data?.kpis?.roleBreakdown?.admin, data?.kpis?.roleBreakdown?.user])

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
      const token = getAuthToken() || getCookie("auth-token")
      const response = await fetch("/api/admin/analytics/overview", {
        cache: "no-store",
        credentials: "include",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      })
      if (!response.ok) {
        const body = await response.text().catch(() => "")
        console.error("Analytics overview HTTP", response.status, body)
        throw new Error("Failed to fetch analytics")
      }
      const json = (await response.json()) as Overview
      setData(json)
    } catch (e) {
      setError("Failed to load analytics")
      console.error("Analytics overview fetch error", e)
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
    return <div className="min-h-screen flex items-center justify-center bg-background text-foreground">Loading…</div>
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-6">
      <div className="container mx-auto space-y-6">
        <BackButton className="mb-2" />
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Analytics (Admin)</h1>
          <div className="flex gap-2">
            <button
              className="px-3 py-2 rounded bg-primary text-primary-foreground text-sm"
              onClick={() => window.open("/api/admin/analytics/export/pdf", "_blank")}
            >
              Export PDF
            </button>
            <button
              className="px-3 py-2 rounded bg-emerald-600 text-white text-sm"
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
              <KpiCard title="Users total" value={data.kpis?.usersTotal ?? 0} />
              <KpiCard title="Actifs (5 min)" value={data.kpis?.usersActifs5min ?? 0} />
              <KpiCard title="Actifs (15 min)" value={data.kpis?.usersActifs15min ?? 0} />
              <KpiCard title="Sessions 24h" value={data.kpis?.sessions24h ?? 0} />
              <KpiCard title="Modules 24h" value={data.kpis?.modulesCompleted24h ?? 0} />
              <KpiCard title="Erreurs 24h" value={data.kpis?.errors24h ?? 0} />
              <KpiCard title="Admins" value={data.kpis?.roleBreakdown?.admin ?? 0} />
              <KpiCard title="Users" value={data.kpis?.roleBreakdown?.user ?? 0} />
            </div>

            <div className="grid xl:grid-cols-2 gap-6">
              <ChartCard title="Actifs (série)" subtitle="Completions per hour (MVP)">
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart data={data.series} margin={{ left: 8, right: 8, top: 8, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                    <XAxis dataKey="t" tick={false} stroke={chartColors.axis} />
                    <YAxis stroke={chartColors.axis} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="completions" stroke={chartColors.primary} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard title="Modules (bar)" subtitle="Complétions sur 7 jours">
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={data.modules7d ?? []}>
                    <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                    <XAxis dataKey="name" stroke={chartColors.axis} interval={0} angle={-20} height={50} textAnchor="end" />
                    <YAxis stroke={chartColors.axis} />
                    <Tooltip />
                    <Bar dataKey="value" fill={chartColors.success} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard title="Trafic (area)" subtitle="J-7 (top) et J-30 (bottom)">
                <ResponsiveContainer width="100%" height={260}>
                  <AreaChart data={(data.traffic?.traffic7d ?? []).map((x) => ({ name: x.date, value: x.count }))}>
                    <defs>
                      <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={chartColors.primary} stopOpacity={0.8} />
                        <stop offset="95%" stopColor={chartColors.primary} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                    <XAxis dataKey="name" stroke={chartColors.axis} />
                    <YAxis stroke={chartColors.axis} />
                    <Tooltip />
                    <Area type="monotone" dataKey="value" stroke={chartColors.primary} fillOpacity={1} fill="url(#grad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard title="Rôles (donut)" subtitle="Admins vs Users">
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Tooltip />
                    <Pie
                      data={roleData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      <Cell fill={chartColors.warning} />
                      <Cell fill={chartColors.primary} />
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </ChartCard>
            </div>

            <Card className="bg-card border border-border">
              <CardHeader>
                <CardTitle>Logs</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-3">
                  <input
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    placeholder="Filtrer par action/ressource…"
                    className="w-full px-3 py-2 rounded bg-background border border-border outline-none text-foreground"
                  />
                </div>
                <div className="overflow-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-muted-foreground">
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
                          <tr key={idx} className="border-t border-border">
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
          <Card className="bg-card border border-border">
            <CardContent className="p-6">No analytics available.</CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

function KpiCard({ title, value }: { title: string; value: number }) {
  return (
    <Card className="bg-card border border-border">
      <CardHeader>
        <CardTitle className="text-sm text-muted-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent className="text-3xl font-semibold text-foreground">{value ?? 0}</CardContent>
    </Card>
  )
}

function ChartCard({ title, subtitle, children }: { title: string; subtitle?: string; children: any }) {
  return (
    <Card className="bg-card border border-border">
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        {subtitle && <div className="text-xs text-muted-foreground -mt-2">{subtitle}</div>}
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
