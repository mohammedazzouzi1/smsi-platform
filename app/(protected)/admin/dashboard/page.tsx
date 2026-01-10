"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Shield,
  Users,
  BookOpen,
  TrendingUp,
  Award,
  BarChart3,
  Settings,
  LogOut,
  UserPlus,
  Plus,
  Eye,
  Megaphone,
  Activity,
  Server,
  MessageSquare,
  TicketPercent,
} from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { useI18n } from "@/lib/i18n"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface Analytics {
  overview: {
    total_users: number
    total_modules: number
    total_attempts: number
    overall_pass_rate: number
  }
  users: {
    total: number
    admins: number
    regular_users: number
  }
  modules: {
    total: number
    active: number
    by_difficulty: {
      beginner: number
      intermediate: number
      advanced: number
    }
  }
  performance: {
    total_attempts: number
    total_passed: number
    pass_rate: number
    module_completion: any[]
  }
  leaderboard: any[]
}

function LanguageSwitcher() {
  const { lang, setLang } = useI18n()
  return (
    <Select value={lang} onValueChange={(v: any) => setLang(v)}>
      <SelectTrigger className="w-[130px]">
        <SelectValue placeholder="Language" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="en">English</SelectItem>
        <SelectItem value="fr">Français</SelectItem>
      </SelectContent>
    </Select>
  )
}

export default function AdminDashboardPage() {
  const router = useRouter()
  const { t } = useI18n()
  const [user, setUser] = useState<any | null>(null)
  const [analytics, setAnalytics] = useState<Analytics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [annHistory, setAnnHistory] = useState<any[] | null>(null)
  const [pushStats, setPushStats] = useState<any | null>(null)
  const [health, setHealth] = useState<any | null>(null)
  const [feedbackItems, setFeedbackItems] = useState<Array<{
    id: number
    rating: number
    comment: string | null
    created_at: string
    email: string
    module_title: string
  }> | null>(null)
  const [feedbackTotal, setFeedbackTotal] = useState<number>(0)

  const getAuthToken = () => {
    if (typeof window === 'undefined') return null
    const keys = ['token', 'auth-token', 'authToken']
    for (const k of keys) {
      const v = localStorage.getItem(k)
      if (v) return v
    }
    return null
  }

  useEffect(() => {
    // Check if user is logged in and is admin
    const userData = localStorage.getItem("user")
    if (!userData) {
      router.push("/login")
      return
    }

    const parsedUser = JSON.parse(userData)
    if (parsedUser.role !== "admin") {
      router.push("/dashboard")
      return
    }

    setUser(parsedUser)
    fetchAnalytics()
    fetchAnnHistory()
    fetchPushStats()
    fetchHealth()
    fetchFeedback()
  }, [router])

  const fetchAnalytics = async (opts?: { from?: string; to?: string }) => {
    try {
      const token = getAuthToken()
      const qs = new URLSearchParams()
      if (opts?.from) qs.set("from", opts.from)
      if (opts?.to) qs.set("to", opts.to)
      const url = `/api/admin/analytics${qs.toString() ? `?${qs}` : ""}`
      const response = await fetch(url, {
        credentials: "include",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      })

      if (!response.ok) {
        const txt = await response.text().catch(() => '')
        console.error('Analytics fetch failed', response.status, txt)
        throw new Error("Failed to fetch analytics")
      }

      const data = await response.json()
      setAnalytics(data.analytics)
    } catch (error) {
      setError("Failed to load analytics data")
      console.error("Fetch analytics error:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" })
      localStorage.removeItem("user")
      localStorage.removeItem("token")
      router.push("/")
    } catch (error) {
      console.error("Logout error:", error)
    }
  }

  // Admin widgets data fetchers
  const fetchAnnHistory = async () => {
    try {
      const token = getAuthToken()
      const res = await fetch('/api/admin/announcements/history', {
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      })
      if (!res.ok) {
        const txt = await res.text().catch(() => '')
        console.error('Announcements history fetch failed', res.status, txt)
        throw new Error('history_failed')
      }
      const data = await res.json()
      setAnnHistory(data.items || [])
    } catch (e) {
      console.error('Fetch announcements history error:', e)
      setAnnHistory([])
    }
  }

  const fetchPushStats = async () => {
    try {
      const token = getAuthToken()
      const res = await fetch('/api/admin/push/stats', {
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      })
      if (!res.ok) {
        const txt = await res.text().catch(() => '')
        console.error('Push stats fetch failed', res.status, txt)
        throw new Error('push_stats_failed')
      }
      const data = await res.json()
      setPushStats(data)
    } catch (e) {
      console.error('Fetch push stats error:', e)
      setPushStats({ devicesTotal: 0, usersWithDevices: 0, announcement: { recipients: 0, reads: 0, readRate: 0 } })
    }
  }

  const fetchHealth = async () => {
    try {
      const token = getAuthToken()
      const res = await fetch('/api/admin/health', {
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      })
      if (!res.ok) {
        const txt = await res.text().catch(() => '')
        console.error('Health fetch failed', res.status, txt)
        throw new Error('health_failed')
      }
      const data = await res.json()
      setHealth(data)
    } catch (e) {
      console.error('Fetch health error:', e)
      setHealth({ checks: { db: { ok: false, latencyMs: 0 }, smtp: { configured: false }, vapid: { configured: false } } })
    }
  }

  const fetchFeedback = async () => {
    try {
      const token = getAuthToken()
      const res = await fetch('/api/admin/feedback?page=1&pageSize=5', {
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      })
      if (!res.ok) {
        const txt = await res.text().catch(() => '')
        console.error('Feedback fetch failed', res.status, txt)
        throw new Error('feedback_failed')
      }
      const data = await res.json()
      setFeedbackItems((data.items || []).map((it: any) => ({
        id: it.id,
        rating: it.rating,
        comment: it.comment,
        created_at: it.created_at,
        email: it.email,
        module_title: it.module_title,
      })))
      setFeedbackTotal(data.total || 0)
    } catch (e) {
      console.error('Fetch feedback error:', e)
      setFeedbackItems([])
      setFeedbackTotal(0)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header (glass) */}
      <header className="border-b border-border bg-white/60 dark:bg-card/50 backdrop-blur supports-[backdrop-filter]:bg-white/50 dark:supports-[backdrop-filter]:bg-card/40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Shield className="h-8 w-8 text-blue-600" />
            <div>
              <h1 className="text-2xl font-bold">{t("adminTitle")}</h1>
              <p className="text-sm text-muted-foreground">{t("adminSubtitle")}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="hidden sm:inline-flex">{t("administrator")}</Badge>
            <LanguageSwitcher />
            <ThemeToggle />
            <div className="hidden sm:flex items-center space-x-2">
              <Shield className="h-4 w-4 opacity-70" />
              <span className="text-sm text-muted-foreground">{user?.name}</span>
            </div>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              {t("logout")}
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">{t("welcomeBack", { name: user?.name })}</h2>
          <p className="text-gray-600">{t("managePlatform")}</p>
        </div>

        {analytics && (
          <>
            {/* Overview Cards */}
            <div className="grid md:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">{t("totalUsers")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-2">
                    <Users className="h-8 w-8 text-blue-600" />
                    <div>
                      <div className="text-2xl font-bold">{analytics.overview.total_users}</div>
                      <div className="text-sm text-gray-500">
                        {analytics.users.admins} {t("admins")}, {analytics.users.regular_users} {t("users")}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">{t("trainingModules")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-2">
                    <BookOpen className="h-8 w-8 text-green-600" />
                    <div>
                      <div className="text-2xl font-bold">{analytics.overview.total_modules}</div>
                      <div className="text-sm text-gray-500">{analytics.modules.active} {t("active")}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">{t("quizAttempts")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-2">
                    <BarChart3 className="h-8 w-8 text-purple-600" />
                    <div>
                      <div className="text-2xl font-bold">{analytics.overview.total_attempts}</div>
                      <div className="text-sm text-gray-500">{t("totalAttempts")}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">{t("passRate")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="h-8 w-8 text-yellow-600" />
                    <div>
                      <div className="text-2xl font-bold">{analytics.overview.overall_pass_rate.toFixed(1)}%</div>
                      <Progress value={analytics.overview.overall_pass_rate} className="w-full mt-2" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Users className="h-5 w-5" />
                    <span>{t("userManagement")}</span>
                  </CardTitle>
                  <CardDescription>{t("manageUserAccounts")}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Link href="/admin/users">
                      <Button variant="outline" className="w-full justify-start bg-transparent">
                        <Eye className="h-4 w-4 mr-2" />
                        {t("viewAllUsers")}
                      </Button>
                    </Link>
                    <Link href="/admin/users/create">
                      <Button variant="outline" className="w-full justify-start bg-transparent">
                        <UserPlus className="h-4 w-4 mr-2" />
                        {t("addNewUser")}
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <BookOpen className="h-5 w-5" />
                    <span>{t("contentManagement")}</span>
                  </CardTitle>
                  <CardDescription>{t("manageTrainingModules")}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Link href="/admin/modules">
                      <Button variant="outline" className="w-full justify-start bg-transparent">
                        <Eye className="h-4 w-4 mr-2" />
                        {t("viewAllModules")}
                      </Button>
                    </Link>
                    <Link href="/admin/modules/create">
                      <Button variant="outline" className="w-full justify-start bg-transparent">
                        <Plus className="h-4 w-4 mr-2" />
                        {t("createModule")}
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <BarChart3 className="h-5 w-5" />
                    <span>{t("analyticsReports") || "Analyses & Rapports"}</span>
                  </CardTitle>
                  <CardDescription>{t("viewDetailedPerformance") || "Voir la performance détaillée"}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Link href="/admin/analytics">
                      <Button variant="outline" className="w-full h-9 px-3 rounded-md justify-start bg-transparent gap-2 font-normal text-sm">
                        <TrendingUp className="h-4 w-4 flex-shrink-0" />
                        <span className="truncate text-left flex-1">{t("viewAnalytics") || "View analytics"}</span>
                      </Button>
                    </Link>
                    <Link href="/admin/reports">
                      <Button variant="outline" className="w-full h-9 px-3 rounded-md justify-start bg-transparent gap-2 font-normal text-sm">
                        <Award className="h-4 w-4 flex-shrink-0" />
                        <span className="truncate text-left flex-1">{t("generateReports") || "Generate reports"}</span>
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Megaphone className="h-5 w-5" />
                    <span>{t("announcements") || "Annonces"}</span>
                  </CardTitle>
                  <CardDescription>{t("sendNotifications") || "Envoyer des notifications"}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Link href="/admin/announcements">
                      <Button variant="outline" className="w-full h-9 px-3 rounded-md justify-start bg-transparent gap-2 font-normal text-sm">
                        <Megaphone className="h-4 w-4 flex-shrink-0" />
                        <span className="truncate text-left flex-1">{t("openAnnouncements") || "Ouvrir les annonces"}</span>
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <TicketPercent className="h-5 w-5" />
                    <span>Coupons</span>
                  </CardTitle>
                  <CardDescription className="text-sm whitespace-nowrap overflow-hidden text-ellipsis truncate">Créer et gérer les codes promos (Plus/Pro)</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Link href="/admin/coupons">
                      <Button variant="outline" className="w-full h-9 px-3 rounded-md justify-start bg-transparent gap-2 font-normal text-sm">
                        <TicketPercent className="h-4 w-4 flex-shrink-0" />
                        <span className="truncate text-left flex-1">Ouvrir gestion des coupons</span>
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Module Performance */}
            <div className="grid lg:grid-cols-2 gap-6 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle>{t("modulePerformance")}</CardTitle>
                  <CardDescription>{t("completionRates")}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analytics.performance.module_completion.slice(0, 5).map((module) => (
                      <div key={module.id} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">{module.title}</span>
                          <Badge
                            variant="outline"
                            className={
                              module.difficulty_level === "beginner"
                                ? "bg-green-50 text-green-700"
                                : module.difficulty_level === "intermediate"
                                  ? "bg-yellow-50 text-yellow-700"
                                  : "bg-red-50 text-red-700"
                            }
                          >
                            {module.difficulty_level}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between text-sm text-gray-600">
                          <span>{module.total_attempts || 0} {t("attempts")}</span>
                          <span>
                            {module.total_attempts > 0
                              ? ((module.passed_attempts / module.total_attempts) * 100).toFixed(1)
                              : 0}
                            % {t("passRate")}
                          </span>
                        </div>
                        <Progress
                          value={module.total_attempts > 0 ? (module.passed_attempts / module.total_attempts) * 100 : 0}
                          className="w-full"
                        />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>{t("topPerformers")}</CardTitle>
                  <CardDescription>{t("usersWithHighestCompletion")}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analytics.leaderboard.slice(0, 5).map((user, index) => (
                      <div key={user.email} className="flex items-center space-x-3">
                        <div className="flex-shrink-0">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                              index === 0
                                ? "bg-yellow-100 text-yellow-800"
                                : index === 1
                                  ? "bg-gray-100 text-gray-800"
                                  : index === 2
                                    ? "bg-orange-100 text-orange-800"
                                    : "bg-blue-100 text-blue-800"
                            }`}
                          >
                            {index + 1}
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-gray-900 truncate">{user.name}</div>
                          <div className="text-xs text-gray-500">
                            {user.passed_modules} {t("modules")} • {user.average_score?.toFixed(1)}% {t("avg")}
                          </div>
                        </div>
                        <div className="flex-shrink-0">
                          <Badge variant="outline">{user.completed_modules} {t("completed")}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Latest Feedback */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MessageSquare className="h-5 w-5" />
                  <span>{t("latestFeedback")}</span>
                </CardTitle>
                <CardDescription>{t("recentModuleFeedback")}</CardDescription>
              </CardHeader>
              <CardContent>
                {!feedbackItems && <div className="text-sm text-gray-500">{t("loading")}</div>}
                {feedbackItems && feedbackItems.length === 0 && (
                  <div className="text-sm text-gray-500">{t("noFeedback")}</div>
                )}
                {feedbackItems && feedbackItems.length > 0 && (
                  <div className="space-y-3">
                    {feedbackItems.map((f) => (
                      <div key={f.id} className="text-sm">
                        <div className="flex items-center justify-between">
                          <div className="font-medium">{f.email || 'Unknown user'}</div>
                          <div className="text-xs text-gray-500">{new Date(f.created_at).toLocaleString()}</div>
                        </div>
                        <div className="text-gray-600">{f.module_title} • {f.rating}/5</div>
                        {f.comment && (
                          <div className="text-gray-700 line-clamp-2">{f.comment}</div>
                        )}
                      </div>
                    ))}
                    <div className="pt-2">
                      <Link className="text-blue-600 text-sm" href="/admin/feedback">{t("viewAllFeedback")}</Link>
                      <span className="text-xs text-gray-500 ml-2">({feedbackTotal} {t("total")})</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* System Status */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Settings className="h-5 w-5" />
                  <span>{t("systemStatus")}</span>
                </CardTitle>
                <CardDescription>{t("platformHealth")}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600 mb-1">✓</div>
                    <div className="text-sm font-medium">{t("isoCompliant")}</div>
                    <div className="text-xs text-gray-500">{t("securityManagement")}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600 mb-1">✓</div>
                    <div className="text-sm font-medium">{t("rgpdCompliant")}</div>
                    <div className="text-xs text-gray-500">{t("dataProtection")}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600 mb-1">✓</div>
                    <div className="text-sm font-medium">{t("systemHealthy")}</div>
                    <div className="text-xs text-gray-500">{t("allServicesOperational")}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  )
}
