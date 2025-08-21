"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ArrowLeft, ShieldCheck, ShieldAlert, Calendar } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"

interface VerifyResponse {
  valid: boolean
  certificate: {
    code: string
    user_name: string
    user_email: string
    module_title: string
    score: number
    passed: boolean
    completed_at: string
    generated: boolean
    verified_at: string | null
  }
}

export default function VerifyCertificateResultPage() {
  const params = useParams<{ code: string }>()
  const router = useRouter()
  const code = decodeURIComponent(params.code || "")
  const [data, setData] = useState<VerifyResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>("")

  useEffect(() => {
    const run = async () => {
      if (!code) {
        setError("Missing code")
        setLoading(false)
        return
      }
      try {
        const res = await fetch(`/api/certificates/verify/${encodeURIComponent(code)}`, { cache: "no-store" })
        if (!res.ok) {
          let msg = `Verification failed (${res.status})`
          try {
            const txt = await res.text()
            if (txt) msg += `: ${txt.slice(0, 200)}`
          } catch {}
          setError(msg)
          return
        }
        const json = (await res.json()) as VerifyResponse
        setData(json)
      } catch (err) {
        console.error(err)
        setError("Failed to verify certificate (network error)")
      } finally {
        setLoading(false)
      }
    }
    run()
  }, [code])

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-white/60 dark:bg-card/50 backdrop-blur-md">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="outline" size="sm" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Certificate verification</h1>
              <p className="text-sm text-muted-foreground">Result for code {code}</p>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              {data?.valid ? (
                <ShieldCheck className="h-6 w-6 text-green-600" />
              ) : (
                <ShieldAlert className="h-6 w-6 text-red-600" />
              )}
              <span>{data?.valid ? "Valid certificate" : loading ? "Verifying..." : "Invalid certificate"}</span>
            </CardTitle>
            <CardDescription>
              {data?.valid
                ? "This certificate code is valid and corresponds to a completed training."
                : loading
                ? "Please wait while we verify the certificate code."
                : "We couldn't find a certificate with this code."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-sm text-muted-foreground">Loading...</div>
            ) : data?.valid ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Holder</span>
                  <span className="text-sm font-medium">{data.certificate.user_name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Email</span>
                  <span className="text-sm">{data.certificate.user_email}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Module</span>
                  <span className="text-sm font-medium">{data.certificate.module_title}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Score</span>
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                    {data.certificate.score.toFixed(1)}%
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <Badge variant="default" className={data.certificate.passed ? "bg-green-600" : "bg-red-600"}>
                    {data.certificate.passed ? "Passed" : "Failed"}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Completed</span>
                  <div className="flex items-center space-x-1 text-sm text-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>{new Date(data.certificate.completed_at).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Code</span>
                  <code className="text-xs bg-muted px-1 py-0.5 rounded">{data.certificate.code}</code>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Generated</span>
                  <span className="text-sm">{data.certificate.generated ? "Yes" : "No"}</span>
                </div>
                {data.certificate.verified_at && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Verified at</span>
                    <span className="text-sm">{new Date(data.certificate.verified_at).toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-end pt-2">
                  <Link href="/certificates">
                    <Button variant="outline">Go to certificates</Button>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-medium text-foreground">Not found</div>
                  <div className="text-sm text-muted-foreground">Please check the code and try again.</div>
                </div>
                <Link href="/certificates/verify">
                  <Button variant="outline">Try another code</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
