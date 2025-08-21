"use client"

// Quiz results page with detailed feedback and certificate eligibility
import { Suspense, useState, useEffect } from "react"
import { useRouter, useParams, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { CheckCircle, XCircle, Award, RotateCcw, Home, Download, Loader2 } from "lucide-react"
import { useI18n } from "@/lib/i18n"

function QuizResultsInner() {
  const router = useRouter()
  const params = useParams()
  const searchParams = useSearchParams()
  const moduleId = params.moduleId as string
  const { t } = useI18n()

  const [user, setUser] = useState<any | null>(null)
  const [downloadingCertificate, setDownloadingCertificate] = useState(false)
  const score = Number.parseFloat(searchParams.get("score") || "0")
  const passed = searchParams.get("passed") === "true"

  // Detailed review state (Phase 2)
  const [detailedResults, setDetailedResults] = useState<Array<{
    quiz_id: number
    question: string
    selected_option: number
    correct_option: number
    is_correct: boolean
    points_earned: number
    explanation: string
  }>>([])
  const [optionsMap, setOptionsMap] = useState<Record<number, string[]>>({})
  const [reviewLoading, setReviewLoading] = useState(true)

  useEffect(() => {
    // Check if user is logged in
    const userData = localStorage.getItem("user")
    if (!userData) {
      router.push("/login")
      return
    }

    setUser(JSON.parse(userData))

    // Load detailed results from sessionStorage (if available)
    try {
      const raw = sessionStorage.getItem(`quizResults:${moduleId}`)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed?.detailed_results)) {
          setDetailedResults(parsed.detailed_results)
        }
      }
    } catch {}

    // Fetch quiz options to map indices -> text for review
    const loadOptions = async () => {
      try {
        const res = await fetch(`/api/quiz/${moduleId}`, { credentials: "include" })
        if (res.ok) {
          const data = await res.json()
          const map: Record<number, string[]> = {}
          for (const q of data.questions || []) {
            map[q.id] = q.options || []
          }
          setOptionsMap(map)
        }
      } catch (e) {
        // non-blocking
        console.error("Load options for review error:", e)
      } finally {
        setReviewLoading(false)
      }
    }
    loadOptions()
  }, [router])

  const handleDownloadCertificate = async () => {
    setDownloadingCertificate(true)

    try {
      const response = await fetch("/api/certificates/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          module_id: Number.parseInt(moduleId),
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to generate certificate")
      }

      // Download the PDF
      const blob = await response.blob()
      const disposition = response.headers.get("content-disposition") || ""
      let filename = `SMSI-Certificate-${moduleId}.pdf`
      const match = disposition.match(/filename="?([^";]+)"?/i)
      if (match && match[1]) filename = match[1]
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error("Certificate download error:", error)
      alert(t("errorDownloadCertificate"))
    } finally {
      setDownloadingCertificate(false)
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600"
    if (score >= 60) return "text-yellow-600"
    return "text-red-600"
  }

  const getScoreMessage = (score: number, passed: boolean) => {
    if (passed) {
      if (score >= 95) return t("congratulations")
      if (score >= 90) return t("congratulations")
      return t("congratulations")
    } else {
      return t("quizComplete")
    }
  }

  // Map option index -> text for a given quiz question
  const getOptionText = (quizId: number, index: number) => {
    const opts = optionsMap[quizId]
    if (!opts || index == null || index < 0 || index >= opts.length) return `Option ${index + 1}`
    return opts[index]
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">{t("quizResults")}</h1>
          <Link href="/dashboard">
            <Button variant="outline">
              <Home className="h-4 w-4 mr-2" />
              {t("backToDashboard")}
            </Button>
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Results Card */}
          <Card className="mb-8">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                {passed ? (
                  <CheckCircle className="h-16 w-16 text-green-600" />
                ) : (
                  <XCircle className="h-16 w-16 text-red-600" />
                )}
              </div>
              <CardTitle className="text-2xl mb-2">{passed ? t("congratulations") : t("quizComplete")}</CardTitle>
              <CardDescription className="text-lg">{getScoreMessage(score, passed)}</CardDescription>
            </CardHeader>
            <CardContent>
              {/* Score Display */}
              <div className="text-center mb-6">
                <div className={`text-6xl font-bold mb-2 ${getScoreColor(score)}`}>{score.toFixed(1)}%</div>
                <Badge variant={passed ? "default" : "destructive"} className="text-lg px-4 py-1">
                  {passed ? t("passedLabel") : t("failedLabel")}
                </Badge>
              </div>

              {/* Progress Bar */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-600">{t("yourScore")}</span>
                  <span className="text-sm text-gray-500">{t("passThreshold")}</span>
                </div>
                <Progress value={score} className="w-full h-3" />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>0%</span>
                  <span className="text-yellow-600">80%</span>
                  <span>100%</span>
                </div>
              </div>

              {/* Detailed Review */}
              {reviewLoading && (
                <div className="flex items-center text-sm text-gray-500 mt-6">
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Loading review...
                </div>
              )}
              {!reviewLoading && detailedResults.length > 0 && (
                <Card className="mt-6">
                  <CardHeader>
                    <CardTitle>Detailed Review</CardTitle>
                    <CardDescription>See correct answers and explanations</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {detailedResults.map((dr, idx) => (
                        <div key={dr.quiz_id} className="border rounded-lg p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1 pr-4">
                              <div className="text-sm text-gray-500 mb-1">Question {idx + 1}</div>
                              <div className="font-medium text-gray-900 mb-2">{dr.question}</div>
                            </div>
                            {dr.is_correct ? (
                              <Badge variant="default">Correct</Badge>
                            ) : (
                              <Badge variant="destructive">Incorrect</Badge>
                            )}
                          </div>
                          <div className="mt-2 grid md:grid-cols-2 gap-3 text-sm">
                            <div className="bg-gray-50 rounded p-3">
                              <div className="text-gray-500 mb-1">Your answer</div>
                              <div className="text-gray-900">{getOptionText(dr.quiz_id, dr.selected_option)}</div>
                            </div>
                            <div className="bg-green-50 rounded p-3">
                              <div className="text-gray-600 mb-1">Correct answer</div>
                              <div className="text-gray-900">{getOptionText(dr.quiz_id, dr.correct_option)}</div>
                            </div>
                          </div>
                          {dr.explanation && (
                            <div className="mt-3 text-sm text-gray-700">
                              <span className="font-medium">Explanation: </span>
                              {dr.explanation}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Certificate Section */}
              {passed && (
                <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 border border-yellow-200 rounded-lg p-6 mb-6">
                  <div className="flex items-center space-x-3 mb-4">
                    <Award className="h-8 w-8 text-yellow-600" />
                    <div>
                      <h3 className="font-semibold text-yellow-800">{t("certificateEarnedTitle")}</h3>
                      <p className="text-sm text-yellow-700">{t("certificateEarnedDesc")}</p>
                    </div>
                  </div>
                  <Button
                    onClick={handleDownloadCertificate}
                    disabled={downloadingCertificate}
                    className="w-full bg-yellow-600 hover:bg-yellow-700"
                  >
                    {downloadingCertificate ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        {t("generatingCertificate")}
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4 mr-2" />
                        {t("downloadCertificate")}
                      </>
                    )}
                  </Button>
                </div>
              )}

              {/* Performance Breakdown */}
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900">{t("performanceSummary")}</h3>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-gray-900">{score.toFixed(1)}%</div>
                    <div className="text-sm text-gray-600">{t("finalScore")}</div>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-gray-900">{passed ? "✓" : "✗"}</div>
                    <div className="text-sm text-gray-600">{t("status")}</div>
                  </div>
                </div>

                {/* Recommendations */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-medium text-blue-800 mb-2">{t("nextSteps")}</h4>
                  <ul className="text-sm text-blue-700 space-y-1">
                    {(passed ? t("nextStepsPassed") : t("nextStepsFailed"))
                      .split("\n")
                      .map((line: string, idx: number) => (
                        <li key={idx}>{line}</li>
                      ))}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/dashboard" className="flex-1">
              <Button variant="outline" className="w-full bg-transparent">
                <Home className="h-4 w-4 mr-2" />
                {t("backToDashboard")}
              </Button>
            </Link>

            {!passed && (
              <Link href={`/quiz/${moduleId}`} className="flex-1">
                <Button className="w-full">
                  <RotateCcw className="h-4 w-4 mr-2" />
                  {t("retakeQuiz")}
                </Button>
              </Link>
            )}

            {passed && (
              <Link href="/dashboard" className="flex-1">
                <Button className="w-full">{t("continueLearning")}</Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function QuizResultsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">Loading...</div>}>
      <QuizResultsInner />
    </Suspense>
  )
}
