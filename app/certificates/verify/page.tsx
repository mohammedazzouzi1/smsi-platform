"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, ShieldCheck } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { useI18n } from "@/lib/i18n"

export default function VerifyCertificatePage() {
  const router = useRouter()
  const { t } = useI18n()
  const [code, setCode] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const c = code.trim()
    if (!c) return
    router.push(`/certificates/verify/${encodeURIComponent(c)}`)
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-white/60 dark:bg-card/50 backdrop-blur-md">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/certificates">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                {t("back")}
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Verify certificate</h1>
              <p className="text-sm text-muted-foreground">Enter the certificate code to verify its authenticity.</p>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-xl">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <ShieldCheck className="h-6 w-6 text-green-600" />
              <span>Certificate verification</span>
            </CardTitle>
            <CardDescription>Paste the code shown on the certificate or scan the QR code.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="code">Certificate code</Label>
                <Input id="code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="SMSI-YYYYMMDD-XXXX-YY-ZZZZ" />
              </div>
              <div className="flex justify-end">
                <Button type="submit">Verify</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
