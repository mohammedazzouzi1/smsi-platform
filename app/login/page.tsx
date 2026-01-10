"use client"

import type React from "react"

// Login page with form validation and security
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Shield, Eye, EyeOff, Loader2 } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { TurnstileCaptcha } from "@/components/security/Turnstile"

export default function LoginPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [captchaToken, setCaptchaToken] = useState("")
  const [challenge, setChallenge] = useState(false)
  const [totpCode, setTotpCode] = useState("")
  const [step2Loading, setStep2Loading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const csrf = document.cookie
        .split(";")
        .map((s) => s.trim())
        .find((c) => c.startsWith("csrf-token="))
        ?.split("=")[1]

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(csrf ? { "x-csrf-token": csrf } : {}),
          ...(captchaToken ? { "x-captcha-token": captchaToken } : {}),
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Login failed")
      }


      // Handle 2FA challenge
      if (data.challenge) {
        setChallenge(true)
        return
      }

      // Store user data in localStorage for client-side access
      localStorage.setItem("user", JSON.stringify(data.user))

      // Redirect based on user role
      if (data.user.role === "admin") {
        router.push("/admin/dashboard")
      } else {
        // Check subscription status before sending to dashboard
        try {
          const subRes = await fetch("/api/subscriptions/me", { credentials: "include" })
          if (subRes.ok) {
            const subData = await subRes.json()
            if (!subData?.subscription?.plan) {
              router.push("/dashboard/subscription")
              return
            }
          }
        } catch (_) {
          // ignore and fallback to dashboard
        }
        router.push("/dashboard")
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : "Login failed")
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handle2faSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStep2Loading(true)
    setError("")
    try {
      const csrf = document.cookie
        .split(";")
        .map((s) => s.trim())
        .find((c) => c.startsWith("csrf-token="))
        ?.split("=")[1]

      const resp = await fetch("/api/auth/2fa/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(csrf ? { "x-csrf-token": csrf } : {}),
          ...(captchaToken ? { "x-captcha-token": captchaToken } : {}),
        },
        body: JSON.stringify({ code: totpCode }),
      })

      const data = await resp.json()
      if (!resp.ok) throw new Error(data.error || "2FA verification failed")

      // Fetch profile to populate localStorage so Dashboard doesn't bounce back to /login
      try {
        const me = await fetch("/api/auth/me", { credentials: "include" })
        if (me.ok) {
          const { user } = await me.json()
          localStorage.setItem("user", JSON.stringify(user))
          // Role-based redirect
          if (user?.role === "admin") {
            router.push("/admin/dashboard")
          } else {
            // Check subscription status before sending to dashboard
            try {
              const subRes = await fetch("/api/subscriptions/me", { credentials: "include" })
              if (subRes.ok) {
                const subData = await subRes.json()
                if (!subData?.subscription?.plan) {
                  router.push("/dashboard/subscription")
                  return
                }
              }
            } catch (_) {
              // ignore and fallback to dashboard
            }
            router.push("/dashboard")
          }
        } else {
          // Fallback redirect if profile fetch fails
          router.push("/dashboard")
        }
      } catch {
        router.push("/dashboard")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "2FA verification failed")
    } finally {
      setStep2Loading(false)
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

      <div className="container mx-auto px-4">
        <div className="min-h-[calc(100vh-5rem)] grid place-items-center">
        <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Shield className="h-8 w-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-foreground">SMSI Platform</h1>
          </div>
          <p className="text-muted-foreground">Secure access to your cybersecurity training</p>
        </div>

        {/* Login Form or 2FA Step */}
        <Card>
          <CardHeader>
            <CardTitle>{challenge ? "Two-Factor Authentication" : "Sign In"}</CardTitle>
            <CardDescription>
              {challenge ? "Enter the 6-digit code from your authenticator app or a backup code" : "Enter your credentials to access your account"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!challenge ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="your.email@company.com"
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={handleChange}
                    required
                    placeholder="Enter your password"
                    className="w-full pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Captcha (conditionally rendered if site key present) */}
              <TurnstileCaptcha onToken={setCaptchaToken} action="login" />

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing In...
                  </>
                ) : (
                  "Sign In"
                )}
              </Button>
              <div className="flex justify-end">
                <Link href="/reset-password/code" className="text-sm text-primary hover:opacity-90">
                  Forgot password?
                </Link>
              </div>
            </form>
            ) : (
            <form onSubmit={handle2faSubmit} className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="totp">Authentication Code</Label>
                <Input
                  id="totp"
                  name="totp"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9A-Za-z]{6,}"
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value.trim())}
                  required
                  placeholder="123456 or BACKUPCODE"
                  className="w-full"
                />
              </div>

              <TurnstileCaptcha onToken={setCaptchaToken} action="login-2fa" />

              <Button type="submit" className="w-full" disabled={step2Loading}>
                {step2Loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  "Verify and continue"
                )}
              </Button>
            </form>
            )}

            <div className="mt-6 text-center">
              <p className="text-sm text-muted-foreground">
                Don't have an account?{" "}
                <Link href="/register" className="text-primary hover:opacity-90 font-medium">
                  Create one here
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Security Notice */}
        <div className="mt-6 text-center">
          <p className="text-xs text-muted-foreground">
            This platform is compliant with ISO 27001, RGPD, and cybersecurity regulations.
            <br />
            Your data is encrypted and securely protected.
          </p>
        </div>
        </div>
        </div>
      </div>
    </div>
  )
}
