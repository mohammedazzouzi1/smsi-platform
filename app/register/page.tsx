"use client"

import type React from "react"

// Registration page with RGPD compliance and validation
import { Suspense, useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Shield, Eye, EyeOff, Loader2, CheckCircle, XCircle } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { BackButton } from "@/components/ui/back-button"
import { TurnstileCaptcha } from "@/components/security/Turnstile"
import { GalaxyBackground } from "@/components/ui/galaxy-background"

function RegisterPageInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    consent_rgpd: false,
    verificationCode: "",
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [verifyMsg, setVerifyMsg] = useState<string>("")
  const [captchaToken, setCaptchaToken] = useState("")
  const [planSlug, setPlanSlug] = useState<string | null>(null)
  const [planInterval, setPlanInterval] = useState<"month" | "year">("month")
  const [plans, setPlans] = useState<Array<{ id: number; name: string; slug: string; price_mad: number; billing_interval: "month" | "year"; features?: any }>>([])
  const [plansLoading, setPlansLoading] = useState(false)
  const [plansError, setPlansError] = useState("")

  const planDesc = (slug: string) => {
    switch (slug) {
      case "free":
        return "Accès de base aux contenus essentiels, idéal pour débuter."
      case "plus":
        return "Plus de modules et support email. Recommandé pour un apprentissage régulier."
      case "pro":
        return "Toutes les fonctionnalités, modules illimités et support prioritaire."
      default:
        return "Choisissez ce plan pour débloquer davantage de contenus."
    }
  }

  // Prefill email/token from URL query (e.g., /register?email=...&token=...)
  useEffect(() => {
    const email = searchParams.get("email")
    const pSlug = searchParams.get("planSlug")
    const pInterval = searchParams.get("planInterval")
    if (email) setFormData((prev) => ({ ...prev, email }))
    if (pSlug) setPlanSlug(pSlug)
    if (pInterval === "year" || pInterval === "month") setPlanInterval(pInterval)
  }, [searchParams])

  // If no plan is selected, redirect to the plan selection step
  useEffect(() => {
    // Wait a tick to allow query parsing
    const t = setTimeout(() => {
      if (!planSlug) {
        router.replace("/subscribe")
      }
    }, 0)
    return () => clearTimeout(t)
  }, [planSlug, router])

  // Load available plans (do not override selected planSlug)
  useEffect(() => {
    let ignore = false
    const load = async () => {
      setPlansLoading(true)
      setPlansError("")
      try {
        const res = await fetch("/api/plans", { cache: "no-store" })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || "Failed to load plans")
        if (!ignore) {
          setPlans(data.plans || [])
        }
      } catch (e) {
        if (!ignore) setPlansError(e instanceof Error ? e.message : "Failed to load plans")
      } finally {
        if (!ignore) setPlansLoading(false)
      }
    }
    load()
    return () => { ignore = true }
  }, [])

  // Password strength validation
  const getPasswordStrength = (password: string) => {
    const checks = {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /\d/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    }

    const score = Object.values(checks).filter(Boolean).length
    return { checks, score }
  }

  const passwordStrength = getPasswordStrength(formData.password)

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

      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(csrf ? { "x-csrf-token": csrf } : {}),
          ...(captchaToken ? { "x-captcha-token": captchaToken } : {}),
        },
        body: JSON.stringify({
          ...formData,
          planSlug: planSlug || undefined,
          planInterval,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Registration failed")
      }

      setSuccess(true)
      setTimeout(() => {
        router.push("/login")
      }, 2000)
    } catch (error) {
      setError(error instanceof Error ? error.message : "Registration failed")
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    let next = value
    if (name === "verificationCode") {
      // keep only digits and limit to 6
      next = value.replace(/\D+/g, "").slice(0, 6)
    }
    setFormData({
      ...formData,
      [name]: next,
    })
  }

  // Send 6-digit verification CODE before registration
  const requestVerificationCode = async () => {
    setVerifyMsg("")
    if (!formData.email) {
      setVerifyMsg("Please enter your email first.")
      return
    }
    try {
      const csrf = document.cookie
        .split(";")
        .map((s) => s.trim())
        .find((c) => c.startsWith("csrf-token="))
        ?.split("=")[1]
      const res = await fetch("/api/auth/verify/request", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(csrf ? { "x-csrf-token": csrf } : {}),
          ...(captchaToken ? { "x-captcha-token": captchaToken } : {}),
        },
        body: JSON.stringify({ email: formData.email, method: "code" }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to send verification code")
      setVerifyMsg("Verification code sent. Check your inbox for the 6-digit code.")
      if (data.code) {
        // Dev helper: show code in UI when running locally
        setVerifyMsg(`Verification code sent. Dev code: ${data.code}`)
      }
    } catch (err) {
      setVerifyMsg(err instanceof Error ? err.message : "Failed to send verification code")
    }
  }

  if (success) {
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
        <div className="flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-foreground mb-2">Registration Successful!</h2>
              <p className="text-muted-foreground mb-4">
                Your account has been created successfully. You will be redirected to the login page.
              </p>
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
            </div>
          </CardContent>
        </Card>
        </div>
      </div>
    )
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
      {/* Background behind content */}
      <GalaxyBackground imageUrl="/bg-wave.jpg" />
      <div className="w-full max-w-7xl mx-auto p-4 relative z-10">
        <BackButton label="Retour" fallbackHref="/subscribe" className="mb-4" />
        {/* Header */}
        <div className="text-center mb-6">
          <div className="flex items-center justify-center space-x-2 mb-2">
            <Shield className="h-8 w-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-foreground">SMSI Platform</h1>
          </div>
          <p className="text-muted-foreground">Create your cybersecurity training account</p>
        </div>

        {/* Two-column layout: form (left) + plan summary (right) */}
        <div className="grid md:grid-cols-3 gap-6 items-start">
          <div className="md:col-span-2">
            {/* Registration Form */}
            <Card>
              <CardHeader>
                <CardTitle>Create Account</CardTitle>
                <CardDescription>Join our cybersecurity awareness training platform</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  {error && (
                    <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}
                  {verifyMsg && (
                    <Alert>
                      <AlertDescription>{verifyMsg}</AlertDescription>
                    </Alert>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      name="name"
                      type="text"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      placeholder="John Doe"
                      className="w-full"
                    />
                  </div>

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
                    <div className="flex gap-2 justify-end">
                      <Button type="button" variant="secondary" onClick={requestVerificationCode}>
                        Send 6-digit code
                      </Button>
                    </div>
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
                        placeholder="Create a strong password"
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

                    {/* Password Strength Indicator */}
                    {formData.password && (
                      <div className="space-y-2">
                        <div className="flex space-x-1">
                          {[1, 2, 3, 4, 5].map((level) => (
                            <div
                              key={level}
                              className={`h-1 flex-1 rounded ${
                                passwordStrength.score >= level
                                  ? passwordStrength.score <= 2
                                    ? "bg-red-500"
                                    : passwordStrength.score <= 4
                                      ? "bg-yellow-500"
                                      : "bg-green-500"
                                  : "bg-gray-200"
                              }`}
                            />
                          ))}
                        </div>
                        <div className="text-xs space-y-1">
                          {Object.entries(passwordStrength.checks).map(([key, valid]) => (
                            <div key={key} className="flex items-center space-x-2">
                              {valid ? (
                                <CheckCircle className="h-3 w-3 text-green-500" />
                              ) : (
                                <XCircle className="h-3 w-3 text-red-500" />
                              )}
                              <span className={valid ? "text-green-600" : "text-red-600"}>
                                {key === "length" && "At least 8 characters"}
                                {key === "uppercase" && "Uppercase letter"}
                                {key === "lowercase" && "Lowercase letter"}
                                {key === "number" && "Number"}
                                {key === "special" && "Special character"}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="verificationCode">Verification code (6 digits)</Label>
                    <Input
                      id="verificationCode"
                      name="verificationCode"
                      type="text"
                      inputMode="numeric"
                      pattern="^[0-9]{6}$"
                      maxLength={6}
                      value={formData.verificationCode}
                      onChange={handleChange}
                      placeholder="Enter the 6-digit code from your email"
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm Password</Label>
                    <div className="relative">
                      <Input
                        id="confirmPassword"
                        name="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required
                        placeholder="Confirm your password"
                        className="w-full pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                      >
                        {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                      <p className="text-xs text-red-600">Passwords do not match</p>
                    )}
                  </div>

                  {/* RGPD Consent */}
                  <div className="space-y-3">
                    <div className="flex items-start space-x-2">
                      <Checkbox
                        id="consent_rgpd"
                        checked={formData.consent_rgpd}
                        onCheckedChange={(checked) => setFormData({ ...formData, consent_rgpd: checked as boolean })}
                        required
                      />
                      <div className="text-sm">
                        <Label htmlFor="consent_rgpd" className="text-sm font-normal cursor-pointer">
                          I consent to the processing of my personal data in accordance with the {" "}
                          <Link href="/privacy" className="text-blue-600 hover:underline">
                            Privacy Policy
                          </Link>{" "}
                          and RGPD regulations. I understand my rights regarding data protection.
                        </Label>
                      </div>
                    </div>
                  </div>

                  {/* Captcha (conditionally rendered if site key present) */}
                  <TurnstileCaptcha onToken={setCaptchaToken} action="register" />

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={loading || !formData.consent_rgpd || passwordStrength.score < 4}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating Account...
                      </>
                    ) : (
                      "Create Account"
                    )}
                  </Button>
                </form>

                <div className="mt-6 text-center">
                  <p className="text-sm text-muted-foreground">
                    Already have an account? {" "}
                    <Link href="/login" className="text-primary hover:opacity-90 font-medium">
                      Sign in here
                    </Link>
                  </p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Want to choose a plan first? {" "}
                    <Link href="/subscribe" className="text-blue-600 hover:underline">Start here</Link>
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right column: Selected plan summary */}
          <div className="md:col-span-1">
            {planSlug && (
              <Card className="sticky top-4">
                <CardHeader>
                  <CardTitle className="text-base">Votre plan</CardTitle>
                </CardHeader>
                <CardContent>
                  {(() => {
                    const sel = plans.find((p) => p.slug === planSlug)
                    const emoji = sel?.slug === "free" ? "🟢" : sel?.slug === "plus" ? "🔵" : sel?.slug === "pro" ? "🟣" : "⚪"
                    const base = Number(sel?.price_mad || 0)
                    const price = planInterval === "year" ? base * 12 : base
                    return (
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <div className="font-semibold flex items-center gap-2">
                            <span className="text-lg" aria-hidden>{emoji}</span>
                            <span>{sel?.name || planSlug}</span>
                          </div>
                          <Link href="/subscribe" className="text-xs text-blue-600 hover:underline">Change</Link>
                        </div>
                        <div className="text-2xl font-bold mb-1">{price.toFixed(2)} MAD/{planInterval === "year" ? "year" : "month"}</div>
                        <div className="text-sm text-muted-foreground mb-3">{sel ? planDesc(sel.slug) : null}</div>
                        <ul className="text-sm space-y-1 list-disc ml-5">
                          {(Array.isArray(sel?.features) ? sel?.features : []).slice(0, 6).map((f: any, i: number) => (
                            <li key={i}>{String(f)}</li>
                          ))}
                        </ul>
                      </div>
                    )
                  })()}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">Loading...</div>}>
      <RegisterPageInner />
    </Suspense>
  )
}
