"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { BackButton } from "@/components/ui/back-button"

export default function ForgotPasswordPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")
    setLoading(true)
    try {
      const res = await fetch("/api/auth/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, method: "link" }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to request reset")
      setSuccess("If the email exists, a reset link has been sent.")
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to request reset")
    } finally {
      setLoading(false)
    }
  }

  const sendCode = async () => {
    setError("")
    setSuccess("")
    setLoading(true)
    try {
      const res = await fetch("/api/auth/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, method: "code" }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to request reset code")
      setSuccess("If the email exists, a 6-digit reset code has been sent.")
      // Navigate to code reset form and prefill email
      router.push(`/reset-password/code?email=${encodeURIComponent(email)}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to request reset code")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <BackButton className="mb-3" />
        <Card>
          <CardHeader>
            <CardTitle>Forgot Password</CardTitle>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert variant="destructive" className="mb-4">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            {success && <div className="mb-4 text-green-700">{success}</div>}
            <form onSubmit={submit} className="space-y-4">
              <Input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              <div className="flex gap-2">
                <Button type="submit" className="w-1/2" disabled={loading}>{loading ? "Sending..." : "Send reset link"}</Button>
                <Button type="button" variant="outline" className="w-1/2" onClick={sendCode} disabled={loading}>
                  {loading ? "Sending..." : "Send 6-digit code"}
                </Button>
              </div>
            </form>
            <div className="text-sm text-gray-600 mt-3">
              If you received a code, you can reset your password here:
              <a className="text-blue-600 hover:underline ml-1" href="/reset-password/code">Use a 6-digit code</a>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
