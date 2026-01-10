"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { BackButton } from "@/components/ui/back-button"
import { Shield } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { TurnstileCaptcha } from "@/components/security/Turnstile"

function ResetByCodeInner() {
  const searchParams = useSearchParams()
  const [email, setEmail] = useState("")
  const [code, setCode] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [loading, setLoading] = useState(false)
  const [captchaToken, setCaptchaToken] = useState("")
  const [sendingCode, setSendingCode] = useState(false)

  useEffect(() => {
    const qpEmail = searchParams.get("email")
    if (qpEmail) setEmail(qpEmail)
  }, [searchParams])

  const onCodeChange = (v: string) => {
    // digits only, max 6
    const digits = v.replace(/\D/g, "").slice(0, 6)
    setCode(digits)
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")
    if (password !== confirm) {
      setError("Passwords do not match")
      return
    }
    if (!/^\d{6}$/.test(code)) {
      setError("Enter a valid 6-digit code")
      return
    }
    setLoading(true)
    try {
      const csrf = document.cookie
        .split(";")
        .map((s) => s.trim())
        .find((c) => c.startsWith("csrf-token="))
        ?.split("=")[1]
      // API does not require email for code-based reset, but we show it in UI for clarity
      const res = await fetch("/api/auth/reset", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(csrf ? { "x-csrf-token": csrf } : {}),
          ...(captchaToken ? { "x-captcha-token": captchaToken } : {}),
        },
        body: JSON.stringify({ code, password }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to reset password")
      setSuccess("Password updated. You can now login.")
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to reset password")
    } finally {
      setLoading(false)
    }
  }

  const sendCode = async () => {
    setError("")
    setSuccess("")
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      setError("Enter a valid email to receive the code")
      return
    }
    setSendingCode(true)
    try {
      const csrf = document.cookie
        .split(";")
        .map((s) => s.trim())
        .find((c) => c.startsWith("csrf-token="))
        ?.split("=")[1]
      const res = await fetch("/api/auth/forgot", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(csrf ? { "x-csrf-token": csrf } : {}),
          ...(captchaToken ? { "x-captcha-token": captchaToken } : {}),
        },
        body: JSON.stringify({ email, method: "code" }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to send code")
      setSuccess("If the email exists, a 6-digit reset code has been sent.")
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to send code")
    } finally {
      setSendingCode(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-white/60 dark:bg-card/50 backdrop-blur-md">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Shield className="h-6 w-6 text-blue-600" />
            <span className="text-sm font-semibold text-foreground">SMSI Platform</span>
          </div>
          <ThemeToggle />
        </div>
      </header>
      <div className="w-full max-w-md mx-auto p-4">
        <BackButton className="mb-3" />
        <Card>
          <CardHeader>
            <CardTitle>Reset Password with Code</CardTitle>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert variant="destructive" className="mb-4">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            {success && <div className="mb-4 text-green-600">{success}</div>}
            <form onSubmit={submit} className="space-y-4">
              <div className="space-y-2">
                <Input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
                <Button type="button" variant="outline" className="w-full" onClick={sendCode} disabled={sendingCode}>
                  {sendingCode ? "Sending..." : "Send code to email"}
                </Button>
              </div>
              <Input type="text" inputMode="numeric" maxLength={6} placeholder="6-digit code" value={code} onChange={(e) => onCodeChange(e.target.value)} required autoFocus />
              <Input type="password" placeholder="New password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              <Input type="password" placeholder="Confirm password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
              {/* Captcha (conditionally rendered if site key present) */}
              <TurnstileCaptcha onToken={setCaptchaToken} action="reset" />
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Saving..." : "Reset Password"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function ResetByCodePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center p-4">Loading...</div>}>
      <ResetByCodeInner />
    </Suspense>
  )
}
