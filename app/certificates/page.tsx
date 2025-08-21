"use client"

// Certificate management page for users
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ArrowLeft, Award, Download, Calendar, Shield, Loader2, Share2 } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { useI18n } from "@/lib/i18n"

interface Certificate {
  id: number
  module_id: number
  module_title: string
  score: number
  completed_at: string
  certificate_generated: boolean
  certificate_code?: string | null
}

export default function CertificatesPage() {
  const router = useRouter()
  const { t } = useI18n()
  const [user, setUser] = useState<any | null>(null)
  const [certificates, setCertificates] = useState<Certificate[]>([])
  const [loading, setLoading] = useState(true)
  const [downloadingId, setDownloadingId] = useState<number | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    // Check if user is logged in
    const userData = localStorage.getItem("user")
    if (!userData) {
      router.push("/login")
      return
    }

    setUser(JSON.parse(userData))
    fetchCertificates()
  }, [router])

  const fetchCertificates = async () => {
    try {
      const response = await fetch("/api/certificates", {
        credentials: "include",
      })

      if (!response.ok) {
        throw new Error("fetch_error")
      }

      const data = await response.json()
      setCertificates(data.certificates)
    } catch (error) {
      setError(t("errorLoadCertificates"))
      console.error("Fetch certificates error:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadCertificate = async (moduleId: number, moduleTitle: string) => {
    setDownloadingId(moduleId)

    try {
      const response = await fetch("/api/certificates/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          module_id: moduleId,
        }),
      })

      if (!response.ok) {
        throw new Error("generate_error")
      }

      // Download the PDF
      const blob = await response.blob()
      const disposition = response.headers.get("content-disposition") || ""
      let filename = `SMSI-Certificate-${moduleTitle.replace(/\s+/g, "-")}.pdf`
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
      setDownloadingId(null)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="bg-white/60 dark:bg-card/50 border-b border-border backdrop-blur-md">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Skeleton className="h-8 w-24" />
              <div>
                <Skeleton className="h-6 w-48 mb-1" />
                <Skeleton className="h-4 w-64" />
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Skeleton className="h-5 w-5 rounded-full" />
              <Skeleton className="h-4 w-24" />
            </div>
          </div>
        </header>
        <div className="container mx-auto px-4 py-8 space-y-8">
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Skeleton className="h-6 w-40" />
                </CardTitle>
                <CardDescription>
                  <Skeleton className="h-4 w-72" />
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-6">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="text-center">
                      <Skeleton className="h-8 w-16 mx-auto mb-2" />
                      <Skeleton className="h-4 w-24 mx-auto" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-5 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Skeleton className="h-4 w-16" />
                      <Skeleton className="h-6 w-20" />
                    </div>
                    <div className="flex items-center justify-between">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-4 w-28" />
                    </div>
                    <Skeleton className="h-10 w-full" />
                    <div className="text-center">
                      <Skeleton className="h-6 w-40 mx-auto" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-white/60 dark:bg-slate-900/60 border-b border-border backdrop-blur-md">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/dashboard">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                {t("back")}
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-foreground">{t("certificates")}</h1>
              <p className="text-sm text-muted-foreground">{t("certificatesDesc")}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Shield className="h-5 w-5 text-blue-600" />
            <span className="text-sm text-muted-foreground">{user?.name}</span>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Overview */}
        <div className="mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Award className="h-6 w-6 text-yellow-600" />
                <span>{t("certificateOverview")}</span>
              </CardTitle>
              <CardDescription>{t("certificateOverviewDesc")}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600 mb-2">{certificates.length}</div>
                  <div className="text-sm text-muted-foreground">{t("certificatesEarned")}</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600 mb-2">
                    {certificates.length > 0
                      ? (certificates.reduce((sum, cert) => sum + cert.score, 0) / certificates.length).toFixed(1)
                      : 0}
                    %
                  </div>
                  <div className="text-sm text-muted-foreground">{t("averageScore")}</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-600 mb-2">
                    {certificates.filter((cert) => cert.certificate_generated).length}
                  </div>
                  <div className="text-sm text-muted-foreground">{t("downloaded")}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Certificates List */}
        {certificates.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {certificates.map((certificate) => (
              <Card
                key={certificate.id}
                className="relative bg-card/70 backdrop-blur-md border border-white/30 dark:border-white/10"
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg mb-2">{certificate.module_title}</CardTitle>
                      <CardDescription>{t("certificateSubtitle")}</CardDescription>
                    </div>
                    <Award className="h-6 w-6 text-yellow-600 flex-shrink-0 ml-2" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Score */}
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">{t("score")}:</span>
                      <Badge variant="default" className="bg-green-100 text-green-800">
                        {certificate.score.toFixed(1)}%
                      </Badge>
                    </div>

                    {/* Completion Date */}
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">{t("completedOn")}:</span>
                      <div className="flex items-center space-x-1 text-sm text-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>{new Date(certificate.completed_at).toLocaleDateString()}</span>
                      </div>
                    </div>

                    {/* Download Button */}
                    <Button
                      onClick={() => handleDownloadCertificate(certificate.module_id, certificate.module_title)}
                      disabled={downloadingId === certificate.module_id}
                      className="w-full"
                    >
                      {downloadingId === certificate.module_id ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          {t("generating")}
                        </>
                      ) : (
                        <>
                          <Download className="h-4 w-4 mr-2" />
                          {t("downloadPdf")}
                        </>
                      )}
                    </Button>

                    {/* Verification code and QR */}
                    <div className="mt-4 space-y-2">
                      {certificate.certificate_code ? (
                        <>
                          <div className="text-xs text-muted-foreground break-all">
                            <span className="font-medium mr-1">{t("verificationCode")}:</span>
                            <code className="bg-muted px-1 py-0.5 rounded">{certificate.certificate_code}</code>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="text-xs text-muted-foreground">{t("scanToVerify")}</div>
                            <a
                              href={`/certificates/verify/${encodeURIComponent(certificate.certificate_code)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block border border-border rounded p-1 bg-card"
                            >
                              {/* Use local QR proxy for reliability */}
                              {(() => {
                                const base = typeof window !== "undefined" ? window.location.origin : (process.env.NEXT_PUBLIC_BASE_URL || "")
                                const verifyUrl = `${base}/certificates/verify/${certificate.certificate_code}`
                                const localQr = `/api/qr?size=100&data=${encodeURIComponent(verifyUrl)}`
                                return (
                                  <img
                                    src={localQr}
                                    alt="QR"
                                    width={100}
                                    height={100}
                                  />
                                )
                              })()}
                            </a>
                          </div>
                          {/* Share on LinkedIn */}
                          <div className="pt-2">
                            {(() => {
                              const base = typeof window !== "undefined" ? window.location.origin : ""
                              const verifyUrl = `${base}/certificates/verify/${encodeURIComponent(certificate.certificate_code!)}`
                              const liUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(verifyUrl)}`
                              return (
                                <a href={liUrl} target="_blank" rel="noopener noreferrer" className="inline-block w-full">
                                  <Button variant="outline" className="w-full">
                                    <Share2 className="h-4 w-4 mr-2" />
                                    Share on LinkedIn
                                  </Button>
                                </a>
                              )
                            })()}
                          </div>
                        </>
                      ) : (
                        <div className="text-xs text-muted-foreground">{t("noVerificationCodeYet")}</div>
                      )}
                    </div>

                    {/* Compliance Badge */}
                    <div className="text-center">
                      <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                        {t("iso27001Compliant")}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12">
              <div className="text-center">
                <Award className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">{t("noCertsTitle")}</h3>
                <p className="text-muted-foreground mb-6">{t("noCerts")}</p>
                <Link href="/dashboard">
                  <Button>{t("startTraining")}</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Information */}
        <Card className="mt-8 bg-card/70 backdrop-blur-md border border-white/30 dark:border-white/10">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="h-5 w-5" />
              <span>{t("certInfo")}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>• {t("certInfoB1")}</p>
              <p>• {t("certInfoB2")}</p>
              <p>• {t("certInfoB3")}</p>
              <p>• {t("certInfoB4")}</p>
              <p>• {t("certInfoB5")}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
