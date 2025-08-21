"use client"

import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { CheckCircle, Clock, Play } from "lucide-react"
import { useI18n } from "@/lib/i18n"

export interface Module {
  id: number
  title: string
  description: string
  duration_minutes: number
  difficulty_level: "beginner" | "intermediate" | "advanced"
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

export function ModuleCard({ module }: { module: Module }) {
  const { t } = useI18n()
  const pct = module.progress?.completed ? 100 : 0

  return (
    <Card className="relative">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg mb-2">{module.title}</CardTitle>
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
              <Clock className="h-4 w-4 text-gray-500" />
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
            <div className="bg-gray-50 p-3 rounded-lg">
              <div className="flex items-center justify-between text-sm">
                <span>
                  {t("score")}: {module.progress.score?.toFixed(1)}%
                </span>
                <Badge variant={module.progress.passed ? "default" : "destructive"}>
                  {module.progress.passed ? t("passed") : t("failed")}
                </Badge>
              </div>
              {module.progress.completed_at && (
                <div className="text-xs text-gray-500 mt-1">
                  {t("completed")}: {new Date(module.progress.completed_at).toLocaleDateString()}
                </div>
              )}
            </div>
          )}

          <Link href={`/modules/${module.id}`} onClick={() => localStorage.setItem("lastModuleId", String(module.id))}>
            <Button className="w-full" variant={module.progress?.completed ? "outline" : "default"}>
              <Play className="h-4 w-4 mr-2" />
              {module.progress?.completed ? t("reviewModule") : t("startModule")}
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
