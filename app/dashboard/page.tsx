"use client"

// User dashboard with progress tracking and module overview
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Shield, BookOpen, Award, Clock, CheckCircle, Play, LogOut, TrendingUp, Lightbulb, Lock } from "lucide-react"
import { useI18n } from "@/lib/i18n"
import LanguageSwitch from "@/components/language-switch"
import { Skeleton } from "@/components/ui/skeleton"
import { ModuleCard } from "@/components/module-card"
import { ThemeToggle } from "@/components/theme-toggle"
import PuzzleCode from "@/components/mini-games/PuzzleCode"
import NotificationsBell from "@/components/notifications/NotificationsBell"

interface ModuleProgress {
  module_id: number
  user_id: number
  completed: boolean
  score?: number
  passed?: boolean
  completed_at?: Date
}

interface Module {
  id: number
  title: string
  description: string
  duration_minutes: number
  difficulty_level: "beginner" | "intermediate" | "advanced"
  tier?: "free" | "pro"
  progress?: ModuleProgress
}

export default function DashboardPage() {
  const router = useRouter()
  const { t } = useI18n()
  const [user, setUser] = useState<any | null>(null)
  const [modules, setModules] = useState<Module[]>([])
  const [reco, setReco] = useState<Module[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [search, setSearch] = useState("")
  const [difficulty, setDifficulty] = useState<"all" | "beginner" | "intermediate" | "advanced">("all")
  const [completion, setCompletion] = useState<"all" | "completed" | "not_completed">("all")
  const [planSlug, setPlanSlug] = useState<"free" | "plus" | "pro">("free")

  // Track last visited module in localStorage when user clicks a module card
  const getResumeModuleId = (): number | null => {
    try {
      const saved = localStorage.getItem("lastModuleId")
      return saved ? Number(saved) : null
    } catch {
      return null
    }
  }

  const fetchRecommendations = async () => {
    try {
      const token = (typeof window !== 'undefined' && localStorage.getItem('token')) || ''
      const res = await fetch('/api/recommendations', { headers: { authorization: `Bearer ${token}` } })
      if (!res.ok) return
      const data = await res.json()
      setReco(data.items || [])
    } catch (e) {
      // silent best-effort
    }
  }

  const getResumeModule = () => {
    const savedId = getResumeModuleId()
    const bySaved = savedId ? modules.find((m) => m.id === savedId) : undefined
    if (bySaved) return bySaved
    const firstNotCompleted = modules.find((m) => !m.progress?.completed)
    return firstNotCompleted || modules[0]
  }

  useEffect(() => {
    // Check if user is logged in
    const userData = localStorage.getItem("user")
    if (!userData) {
      router.push("/login")
      return
    }

    const parsedUser = JSON.parse(userData)
    setUser(parsedUser)

    // Fetch modules and progress
    fetchModules()
    // Fetch recommendations (best-effort)
    fetchRecommendations()
    // Fetch current subscription/plan
    fetchPlan()
  }, [router])

  const fetchPlan = async () => {
    try {
      const res = await fetch("/api/subscriptions/me", { credentials: "include" })
      if (!res.ok) return
      const data = await res.json()
      const slug = (data.subscription?.plan?.slug as "free" | "plus" | "pro") || "free"
      setPlanSlug(slug)
    } catch (e) {
      // ignore and keep default free
    }
  }

  const fetchModules = async () => {
    try {
      const response = await fetch("/api/modules", {
        credentials: "include",
      })

      if (!response.ok) {
        throw new Error("fetch_modules_error")
      }

      const data = await response.json()
      setModules(data.modules)
    } catch (error) {
      setError(t("errorLoadModules"))
      console.error("Fetch modules error:", error)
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

  const getDifficultyColor = (level: string) => {
    switch (level) {
      case "beginner":
        return "bg-green-100 text-green-800"
      case "intermediate":
        return "bg-yellow-100 text-yellow-800"
      case "advanced":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getProgressStats = () => {
    const completed = modules.filter((m) => m.progress?.completed).length
    const passed = modules.filter((m) => m.progress?.passed).length
    const total = modules.length
    const progressPercentage = total > 0 ? (completed / total) * 100 : 0

    return { completed, passed, total, progressPercentage }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-white/60 dark:bg-card/50 backdrop-blur-md">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Skeleton className="h-8 w-8 rounded-full" />
              <Skeleton className="h-6 w-48" />
            </div>
            <div className="flex items-center space-x-4">
              <Skeleton className="h-8 w-24" />
              <Skeleton className="h-8 w-24" />
              <Skeleton className="h-8 w-24" />
            </div>
          </div>
        </header>
        <div className="container mx-auto px-4 py-8 space-y-8">
          <div className="grid md:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="bg-card text-card-foreground border border-border">
                <CardHeader className="pb-2">
                  <Skeleton className="h-4 w-32" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-24 mb-2" />
                  <Skeleton className="h-3 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="bg-card text-card-foreground border border-border">
                <CardHeader>
                  <Skeleton className="h-5 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    )
  }

  const stats = getProgressStats()

  const filteredModules = modules
    .filter((m) =>
      search.trim()
        ? m.title.toLowerCase().includes(search.toLowerCase()) ||
          m.description.toLowerCase().includes(search.toLowerCase())
        : true,
    )
    .filter((m) => (difficulty === "all" ? true : m.difficulty_level === difficulty))
    .filter((m) =>
      completion === "all"
        ? true
        : completion === "completed"
          ? Boolean(m.progress?.completed)
          : !m.progress?.completed,
    )

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-white/60 dark:bg-card/50 backdrop-blur-md">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Shield className="h-8 w-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-foreground">{t("appTitle")}</h1>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Shield className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">{user?.name}</span>
              <Badge variant="outline" className="ml-2">
                {planSlug === "free" ? "Free" : planSlug === "plus" ? "Plus" : "Pro"}
              </Badge>
            </div>
            <Link href="/dashboard/profile">
              <Button variant="outline" size="sm">
                {t("profile")}
              </Button>
            </Link>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              {t("logout")}
            </Button>
            <NotificationsBell />
            <ThemeToggle />
            <LanguageSwitch />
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
          <h2 className="text-3xl font-bold text-foreground mb-2">{t("welcome", user?.name)}</h2>
          <p className="text-muted-foreground">{t("welcomeSub")}</p>
        </div>

        {/* Resume CTA + Tip of the Day */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="md:col-span-2 bg-card text-card-foreground border border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{t("resumeWhereLeft")}</CardTitle>
            </CardHeader>
            <CardContent>
              {(() => {
                const resume = getResumeModule()
                const locked = resume?.tier === "pro" && planSlug === "free"
                return resume ? (
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xl font-semibold mb-1 text-foreground flex items-center gap-2">
                        {resume.title}
                        {resume.tier === "pro" && <Badge variant="outline">PRO</Badge>}
                        {locked && <Lock className="h-4 w-4" />}
                      </div>
                      <div className="text-sm text-muted-foreground">{resume.description}</div>
                    </div>
                    {locked ? (
                      <Link href="/dashboard/subscription">
                        <Button>
                          <Lock className="h-4 w-4 mr-2" /> Upgrade
                        </Button>
                      </Link>
                    ) : (
                      <Link href={`/modules/${resume.id}`} onClick={() => localStorage.setItem("lastModuleId", String(resume.id))}>
                        <Button>
                          <Play className="h-4 w-4 mr-2" />
                          {t("continue")}
                        </Button>
                      </Link>
                    )}
                  </div>
                ) : (
                  <div className="text-muted-foreground">—</div>
                )
              })()}
            </CardContent>
          </Card>
          <Card className="bg-card text-card-foreground border border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center">
                <Lightbulb className="h-4 w-4 mr-2 text-amber-500" />
                {t("tipOfDay")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {(() => {
                const tips = {
                  en: [
                    "Use a password manager and enable MFA everywhere.",
                    "Beware of links in unexpected emails; verify the sender domain.",
                    "Lock your screen when away from your desk (Win+L / Ctrl+Cmd+Q).",
                  ],
                  fr: [
                    "Utilisez un gestionnaire de mots de passe et activez la MFA partout.",
                    "Méfiez-vous des liens dans des e‑mails inattendus; vérifiez le domaine de l'expéditeur.",
                    "Verrouillez votre écran lorsque vous vous absentez (Win+L / Ctrl+Cmd+Q).",
                  ],
                }
                const lang = (typeof window !== "undefined" && (localStorage.getItem("lang") as "en" | "fr")) || "en"
                const arr = tips[lang]
                const idx = new Date().getDate() % arr.length
                return <p className="text-sm text-muted-foreground">{arr[idx]}</p>
              })()}
            </CardContent>
          </Card>
        </div>

        {/* Progress Overview */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-card text-card-foreground border border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{t("overallProgress")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-8 w-8 text-blue-600" />
                <div>
                  <div className="text-2xl font-bold text-foreground">{Math.round(stats.progressPercentage)}%</div>
                  <Progress value={stats.progressPercentage} className="w-full mt-2" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card text-card-foreground border border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{t("modulesCompleted")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-8 w-8 text-green-600" />
                <div>
                  <div className="text-2xl font-bold text-foreground">{stats.completed}</div>
                  <div className="text-sm text-muted-foreground">{t("of")} {stats.total}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card text-card-foreground border border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{t("modulesPassed")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <Award className="h-8 w-8 text-yellow-600" />
                <div>
                  <div className="text-2xl font-bold text-foreground">{stats.passed}</div>
                  <div className="text-sm text-muted-foreground">{t("scoreGte80")}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card text-card-foreground border border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{t("availableModules")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <BookOpen className="h-8 w-8 text-purple-600" />
                <div>
                  <div className="text-2xl font-bold text-foreground">{stats.total}</div>
                  <div className="text-sm text-muted-foreground">{t("trainingModulesNoun")}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recommended for you */}
        {reco.length > 0 && (
          <div className="mb-8">
            <Card className="bg-card text-card-foreground border border-border">
              <CardHeader>
                <CardTitle>Recommended for you</CardTitle>
                <CardDescription>Based on your progress and difficulty.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {reco.map((m) => (
                    <ModuleCard key={`reco-${m.id}`} module={m} userPlanSlug={planSlug} />
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Quick Challenges */}
        <div className="mb-8">
          <Card className="bg-card text-card-foreground border border-border">
            <CardHeader>
              <CardTitle>Quick Challenges</CardTitle>
              <CardDescription>Short interactive exercises to practice. Try the coding puzzle below.</CardDescription>
            </CardHeader>
            <CardContent>
              <PuzzleCode />
            </CardContent>
          </Card>
        </div>

        {/* Training Modules */}
        <div id="training-modules" className="mb-8">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-4">
            <h3 className="text-2xl font-bold text-foreground">{t("trainingModules")}</h3>
            <div className="flex flex-col md:flex-row gap-3 md:items-center">
              <div className="w-full md:w-64">
                <Input
                  placeholder={t("searchModules")}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <Select value={difficulty} onValueChange={(v) => setDifficulty(v as any)}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder={t("difficulty")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("allLevels")}</SelectItem>
                  <SelectItem value="beginner">{t("beginner")}</SelectItem>
                  <SelectItem value="intermediate">{t("intermediate")}</SelectItem>
                  <SelectItem value="advanced">{t("advanced")}</SelectItem>
                </SelectContent>
              </Select>
              <Select value={completion} onValueChange={(v) => setCompletion(v as any)}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder={t("completion")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("all")}</SelectItem>
                  <SelectItem value="completed">{t("completed")}</SelectItem>
                  <SelectItem value="not_completed">{t("notCompleted")}</SelectItem>
                </SelectContent>
              </Select>
              {(search || difficulty !== "all" || completion !== "all") && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearch("")
                    setDifficulty("all")
                    setCompletion("all")
                  }}
                >
                  {t("reset")}
                </Button>
              )}
            </div>
          </div>
          {filteredModules.length === 0 ? (
            <div className="border border-border rounded-md p-8 text-center text-sm text-muted-foreground bg-card">
              {search || difficulty !== "all" || completion !== "all"
                ? t("noData")
                : t("noData")}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredModules.map((module) => (
                <ModuleCard key={module.id} module={module} userPlanSlug={planSlug} />
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <Card className="bg-card text-card-foreground border border-border">
          <CardHeader>
            <CardTitle>{t("quickActions")}</CardTitle>
            <CardDescription>{t("quickActionsDesc")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-4 gap-4">
              <Link href="/certificates">
                <Button
                  variant="outline"
                  className="h-auto p-4 flex flex-col items-center space-y-2 bg-transparent w-full"
                >
                  <Award className="h-6 w-6" />
                  <span>{t("viewCertificates")}</span>
                </Button>
              </Link>
              <Link href="#training-modules">
                <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2 bg-transparent w-full">
                  <BookOpen className="h-6 w-6" />
                  <span>{t("learningResources")}</span>
                </Button>
              </Link>
              <Link href="/security">
                <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2 bg-transparent w-full">
                  <Shield className="h-6 w-6" />
                  <span>{t("securityHub")}</span>
                </Button>
              </Link>
              <Link href="/dashboard/leaderboard">
                <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2 bg-transparent w-full">
                  <TrendingUp className="h-6 w-6" />
                  <span>{t("leaderboard")}</span>
                </Button>
              </Link>
              <Link href="/dashboard/subscription">
                <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2 bg-transparent w-full">
                  <span className="text-lg">💳</span>
                  <span>Subscription</span>
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
