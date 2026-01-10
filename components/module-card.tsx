"use client"

import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { CheckCircle, Clock, Play, Lock } from "lucide-react"
import { useI18n } from "@/lib/i18n"

export interface Module {
  id: number
  title: string
  description: string
  duration_minutes: number
  difficulty_level: "beginner" | "intermediate" | "advanced"
  tier?: "free" | "pro"
  progress?: {
    module_id: number
    user_id: number
    completed: boolean
    score?: number
    passed?: boolean
    completed_at?: Date | string
  }
}

function getDifficultyColor(level: string) {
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

export function ModuleCard({ module, userPlanSlug = "free" as const }: { module: Module; userPlanSlug?: "free" | "plus" | "pro" }) {
  const { t } = useI18n()
  const pct = module.progress?.completed ? 100 : 0
  const isPro = module.tier === "pro"
  const isFreeUser = userPlanSlug === "free"
  const locked = isPro && isFreeUser

  return (
    <Card className="relative overflow-hidden">
      {locked && (
        <div className="absolute inset-0 z-10 bg-black/40 backdrop-blur-[1px] flex items-center justify-center">
          <div className="text-center space-y-2">
            <div className="flex items-center justify-center gap-2 text-white">
              <Lock className="h-5 w-5" />
              <span className="text-sm font-medium">Pro module</span>
            </div>
            <Link href="/dashboard/subscription">
              <Button size="sm" className="bg-white text-black hover:bg-white/90">Upgrade to unlock</Button>
            </Link>
          </div>
        </div>
      )}
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg mb-2 flex items-center gap-2">
              {module.title}
              {module.tier === "pro" && <Badge variant="outline">PRO</Badge>}
            </CardTitle>
            <CardDescription className="text-sm">{module.description}</CardDescription>
          </div>
          {module.progress?.completed && (
            <CheckCircle className="h-6 w-6 text-green-600 flex-shrink-0 ml-2" />
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span>
                {module.duration_minutes} {t("min")}
              </span>
            </div>
            <Badge className={getDifficultyColor(module.difficulty_level)}>
              {module.difficulty_level}
            </Badge>
          </div>

          <div className="space-y-1">
            <Progress value={pct} />
            <div className="text-xs text-gray-500 text-right">{pct}%</div>
          </div>

          {module.progress?.completed && (
            <div className="bg-muted p-3 rounded-lg">
              <div className="flex items-center justify-between text-sm">
                <span>
                  {t("score")}: {module.progress.score?.toFixed(1)}%
                </span>
                <Badge variant={module.progress.passed ? "default" : "destructive"}>
                  {module.progress.passed ? t("passed") : t("failed")}
                </Badge>
              </div>
              {module.progress.completed_at && (
                <div className="text-xs text-muted-foreground mt-1">
                  {t("completed")}: {new Date(module.progress.completed_at).toLocaleDateString()}
                </div>
              )}
            </div>
          )}

          {locked ? (
            <Link href="/dashboard/subscription">
              <Button className="w-full" variant="secondary">
                <Lock className="h-4 w-4 mr-2" />
                Unlock with Pro
              </Button>
            </Link>
          ) : (
            <Link href={`/modules/${module.id}`} onClick={() => localStorage.setItem("lastModuleId", String(module.id))}>
              <Button className="w-full" variant={module.progress?.completed ? "outline" : "default"}>
                <Play className="h-4 w-4 mr-2" />
                {module.progress?.completed ? t("reviewModule") : t("startModule")}
              </Button>
            </Link>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
