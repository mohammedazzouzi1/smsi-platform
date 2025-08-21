"use client"

// Individual training module page with content display
import { useState, useEffect, useRef } from "react"
import { useRouter, useParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, Clock, BookOpen, Play, Shield } from "lucide-react"
import { Textarea } from "@/components/ui/textarea"

interface Module {
  id: number
  title: string
  description: string
  content: string
  duration_minutes: number
  difficulty_level: "beginner" | "intermediate" | "advanced"
}

export default function ModulePage() {
  const router = useRouter()
  const params = useParams()
  const moduleId = params.id as string

  const [module, setModule] = useState<Module | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [readingMinutes, setReadingMinutes] = useState<number | null>(null)
  const [scrollProgress, setScrollProgress] = useState<number>(0)
  const contentRef = useRef<HTMLDivElement | null>(null)
  // Feedback state
  const [rating, setRating] = useState<number>(0)
  const [comment, setComment] = useState<string>("")
  const [fbSubmitting, setFbSubmitting] = useState(false)
  const [fbMsg, setFbMsg] = useState<string>("")

  useEffect(() => {
    // Check if user is logged in
    const userData = localStorage.getItem("user")
    if (!userData) {
      router.push("/login")
      return
    }

    fetchModule()
  }, [moduleId, router])

  const fetchModule = async () => {
    try {
      const response = await fetch(`/api/modules/${moduleId}`, {
        credentials: "include",
      })

      if (!response.ok) {
        throw new Error("Failed to fetch module")
      }

      const data = await response.json()
      setModule(data.module)
      // Estimate reading time based on content text (200 wpm)
      if (data?.module?.content) {
        const tmp = document.createElement("div")
        tmp.innerHTML = data.module.content as string
        const text = tmp.textContent || tmp.innerText || ""
        const words = text.trim().split(/\s+/).filter(Boolean)
        const minutes = Math.max(1, Math.ceil(words.length / 200))
        setReadingMinutes(minutes)
      } else {
        setReadingMinutes(null)
      }
    } catch (error) {
      setError("Failed to load training module")
      console.error("Fetch module error:", error)
    } finally {
      setLoading(false)
    }
  }

  // Track scroll progress across the module content
  useEffect(() => {
    const onScroll = () => {
      const el = contentRef.current
      if (!el) return setScrollProgress(0)
      const rect = el.getBoundingClientRect()
      const elTop = window.scrollY + rect.top
      const elHeight = el.scrollHeight
      const viewportBottom = window.scrollY + window.innerHeight
      const progressRaw = (viewportBottom - elTop) / elHeight
      const pct = Math.min(100, Math.max(0, Math.round(progressRaw * 100)))
      setScrollProgress(pct)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [module])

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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (error || !module) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <Alert variant="destructive">
              <AlertDescription>{error || "Module not found"}</AlertDescription>
            </Alert>
            <div className="mt-4">
              <Link href="/dashboard">
                <Button variant="outline" className="w-full bg-transparent">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top sticky reading progress bar */}
      <div className="fixed top-0 left-0 right-0 z-30 h-1 bg-transparent">
        <Progress value={scrollProgress} className="h-1 rounded-none" />
      </div>
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Shield className="h-8 w-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">SMSI Platform</h1>
          </div>
          <Link href="/dashboard">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Module Header */}
        <div className="mb-8">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">{module.title}</h2>
              <p className="text-lg text-gray-600">{module.description}</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-600">{module.duration_minutes} minutes</span>
            </div>
            <Badge className={getDifficultyColor(module.difficulty_level)}>{module.difficulty_level}</Badge>
            {readingMinutes !== null && (
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Clock className="h-4 w-4 text-gray-500" />
                <span>~{readingMinutes} min read</span>
              </div>
            )}
          </div>
        </div>

        {/* Module Content */}
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BookOpen className="h-5 w-5" />
                  <span>Training Content</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div ref={contentRef} className="prose prose-blue max-w-none" dangerouslySetInnerHTML={{ __html: module.content }} />
              </CardContent>
            </Card>

            {/* Quick Feedback */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="text-lg">Quick Feedback</CardTitle>
                <CardDescription>Help us improve: two short questions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="text-sm font-medium mb-1">How helpful was this module?</div>
                    <div className="flex items-center gap-2">
                      {[1,2,3,4,5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setRating(n)}
                          className={`h-9 w-9 rounded border text-sm ${rating >= n ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-700 border-gray-300"}`}
                          aria-label={`Rate ${n}`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="text-sm font-medium mb-1">Any quick feedback?</div>
                    <Textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Optional comment (max 500 chars)"
                      maxLength={500}
                      rows={3}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="text-xs text-gray-500">Thank you! Your response helps us prioritize content.</div>
                    <Button
                      onClick={async () => {
                        if (!rating) { setFbMsg("Please select a rating"); return }
                        try {
                          setFbSubmitting(true); setFbMsg("")
                          const res = await fetch(`/api/modules/${module.id}/feedback`, {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            credentials: "include",
                            body: JSON.stringify({ rating, comment }),
                          })
                          if (!res.ok) throw new Error("submit_error")
                          setFbMsg("Feedback submitted. Thanks!")
                        } catch (e) {
                          setFbMsg("Failed to submit feedback")
                        } finally {
                          setFbSubmitting(false)
                        }
                      }}
                      disabled={fbSubmitting}
                    >
                      {fbSubmitting ? "Submitting..." : "Submit Feedback"}
                    </Button>
                  </div>
                  {fbMsg && (
                    <div className={`text-sm mt-1 ${fbMsg.includes('Thanks') ? 'text-green-600' : 'text-red-600'}`}>{fbMsg}</div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="space-y-6">
              {/* Module Info */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Module Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="text-sm font-medium text-gray-600 mb-1">Duration</div>
                    <div className="flex items-center space-x-2">
                      <Clock className="h-4 w-4 text-gray-500" />
                      <span>{module.duration_minutes} minutes</span>
                    </div>
                  </div>

                  <div>
                    <div className="text-sm font-medium text-gray-600 mb-1">Difficulty</div>
                    <Badge className={getDifficultyColor(module.difficulty_level)}>{module.difficulty_level}</Badge>
                  </div>

                  <div>
                    <div className="text-sm font-medium text-gray-600 mb-2">Learning Objectives</div>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• Understand key cybersecurity concepts</li>
                      <li>• Identify potential security threats</li>
                      <li>• Apply best practices in daily work</li>
                      <li>• Recognize compliance requirements</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>

              {/* Quiz Action */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Assessment</CardTitle>
                  <CardDescription>Test your knowledge with an interactive quiz</CardDescription>
                </CardHeader>
                <CardContent>
                  <Link href={`/quiz/${module.id}`}>
                    <Button className="w-full">
                      <Play className="h-4 w-4 mr-2" />
                      Take Quiz
                    </Button>
                  </Link>
                  <p className="text-xs text-gray-500 mt-2">Score 80% or higher to earn your certificate</p>
                </CardContent>
              </Card>

              {/* Security Notice */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center space-x-2">
                    <Shield className="h-4 w-4" />
                    <span>Compliance</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600">
                    This training module is designed to meet ISO 27001, ISO 27002, and RGPD compliance requirements for
                    cybersecurity awareness.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
