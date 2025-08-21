"use client"
import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Shield } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { TurnstileCaptcha } from "@/components/security/Turnstile"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"

export default function ResetPasswordPage() {
  const params = useParams()
  const router = useRouter()
  const token = params?.token as string
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [loading, setLoading] = useState(false)
  const [captchaToken, setCaptchaToken] = useState("")

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")
    if (password !== confirm) {
      setError("Passwords do not match")
      return
    }
    setLoading(true)
    try {
      const csrf = document.cookie
        .split(";")
        .map((s) => s.trim())
        .find((c) => c.startsWith("csrf-token="))
        ?.split("=")[1]
      const res = await fetch("/api/auth/reset", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(csrf ? { "x-csrf-token": csrf } : {}),
          ...(captchaToken ? { "x-captcha-token": captchaToken } : {}),
        },
        body: JSON.stringify({ token, password }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to reset password")
      setSuccess("Password updated. You can now login.")
      setTimeout(() => router.push("/login"), 1200)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to reset password")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header (glass) */}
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
        <Card>
          <CardHeader>
            <CardTitle>Reset Password</CardTitle>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert variant="destructive" className="mb-4">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            {success && <div className="mb-4 text-green-600">{success}</div>}
            <form onSubmit={submit} className="space-y-4">
              <Input type="password" placeholder="New password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              <Input type="password" placeholder="Confirm password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
              {/* Captcha (conditionally rendered if site key present) */}
              <TurnstileCaptcha onToken={setCaptchaToken} action="reset" />
              <Button type="submit" className="w-full" disabled={loading}>{loading ? "Saving..." : "Reset Password"}</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
