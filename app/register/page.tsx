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

function RegisterPageInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    consent_rgpd: false,
    verificationToken: "",
    verificationCode: "",
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [verifyMsg, setVerifyMsg] = useState<string>("")
  const [captchaToken, setCaptchaToken] = useState("")

  // Prefill email/token from URL query (e.g., /register?email=...&token=...)
  useEffect(() => {
    const email = searchParams.get("email")
    const token = searchParams.get("token")
    setFormData((prev) => ({
      ...prev,
      email: email ?? prev.email,
      verificationToken: token ?? prev.verificationToken,
    }))
  }, [searchParams])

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
        body: JSON.stringify(formData),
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

  // Send verification LINK before registration
  const requestVerificationLink = async () => {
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
        body: JSON.stringify({ email: formData.email, method: "link" }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to send verification email")
      setVerifyMsg("Verification email sent. Check your inbox for the link.")
      // In dev, optionally capture link
      if (data.verificationLink) {
        setVerifyMsg(`Verification email sent. Dev link: ${data.verificationLink}`)
      }
    } catch (err) {
      setVerifyMsg(err instanceof Error ? err.message : "Failed to send verification email")
    }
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
      <div className="w-full max-w-md mx-auto p-4">
        <BackButton className="mb-4" />
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Shield className="h-8 w-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-foreground">SMSI Platform</h1>
          </div>
          <p className="text-muted-foreground">Create your cybersecurity training account</p>
        </div>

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
                  <Button type="button" variant="secondary" onClick={requestVerificationLink}>
                    Send verification link
                  </Button>
                  <Button type="button" variant="outline" onClick={requestVerificationCode}>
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
                <Label htmlFor="verificationToken">Verification token (from link)</Label>
                <Input
                  id="verificationToken"
                  name="verificationToken"
                  type="text"
                  value={formData.verificationToken}
                  onChange={handleChange}
                  placeholder="Paste the token from your email link"
                  className="w-full"
                />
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
                      I consent to the processing of my personal data in accordance with the{" "}
                      <Link href="/privacy" className="text-blue-600 hover:text-blue-800 underline">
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
                Already have an account?{" "}
                <Link href="/login" className="text-primary hover:opacity-90 font-medium">
                  Sign in here
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Security Notice */}
        <div className="mt-6 text-center">
          <p className="text-xs text-muted-foreground">
            By creating an account, you agree to our cybersecurity training terms.
            <br />
            All data is encrypted and compliant with ISO 27001 and RGPD standards.
          </p>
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
