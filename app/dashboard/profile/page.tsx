"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Award, Download, Loader2 } from "lucide-react"
import { Switch } from "@/components/ui/switch"
import { useI18n } from "@/lib/i18n"
import LanguageSwitch from "@/components/language-switch"
import { TurnstileCaptcha } from "@/components/security/Turnstile"

const schema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  phone_number: z
    .string()
    .optional()
    .refine((v) => !v || /^\+?[0-9\s-]{7,20}$/.test(v), {
      message: "Invalid phone number",
    }),
})

type FormData = z.infer<typeof schema>

export default function ProfilePage() {
  const { toast } = useToast()
  const { t } = useI18n()
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [certificates, setCertificates] = useState<{
    id: number
    module_id: number
    module_title: string
    score: number
    completed_at: string
    certificate_generated: boolean
  }[]>([])
  const [downloadingId, setDownloadingId] = useState<number | null>(null)
  const [xp, setXp] = useState<number>(0)
  const [streak, setStreak] = useState<number>(0)
  const [leaderboardOptIn, setLeaderboardOptIn] = useState<boolean>(true)
  // 2FA state
  const [captchaToken, setCaptchaToken] = useState("")
  const [twoFAEnabled, setTwoFAEnabled] = useState<boolean>(false)
  const [twoFASettingUp, setTwoFASettingUp] = useState<boolean>(false)
  const [qrDataUrl, setQrDataUrl] = useState<string>("")
  const [otpAuthUrl, setOtpAuthUrl] = useState<string>("")
  const [verifyCode, setVerifyCode] = useState<string>("")
  const [backupCodes, setBackupCodes] = useState<string[] | null>(null)
  const [disablePassword, setDisablePassword] = useState<string>("")
  const [disableCode, setDisableCode] = useState<string>("")
  const [twoFALoading, setTwoFALoading] = useState<boolean>(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  useEffect(() => {
    async function load() {
      try {
        // Profile
        const res = await fetch("/api/profile", { cache: "no-store" })
        if (!res.ok) throw new Error("Failed to load profile")
        const data = await res.json()
        const u = data.user
        reset({ name: u.name, email: u.email, phone_number: u.phone_number ?? "" })
        setAvatarUrl(u.avatar_url || null)
        setXp(u.xp ?? 0)
        setStreak(u.streak_count ?? 0)
        setLeaderboardOptIn(typeof u.leaderboard_opt_in === "boolean" ? u.leaderboard_opt_in : true)
        setTwoFAEnabled(!!u.totp_enabled)

        // Certificates
        const certRes = await fetch("/api/certificates", { cache: "no-store" })
        if (certRes.ok) {
          const certData = await certRes.json()
          setCertificates(certData.certificates || [])
        }

        // done
      } catch (e: any) {
        toast({ title: "Error", description: e.message, variant: "destructive" })
      }
    }
    load()
  }, [reset, toast])

  const onSubmit = async (values: FormData) => {
    setLoading(true)
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, leaderboard_opt_in: leaderboardOptIn }),
      })
      if (!res.ok) throw new Error("Failed to save profile")
      const data = await res.json()
      setAvatarUrl(data.user.avatar_url || null)
      setXp(data.user.xp ?? 0)
      setStreak(data.user.streak_count ?? 0)
      setLeaderboardOptIn(typeof data.user.leaderboard_opt_in === "boolean" ? data.user.leaderboard_opt_in : true)
      toast({ title: "Saved", description: "Profile updated" })
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  const onUpload = async (file: File) => {
    const fd = new FormData()
    fd.append("file", file)
    setLoading(true)
    try {
      const res = await fetch("/api/profile/avatar", { method: "POST", body: fd })
      if (!res.ok) throw new Error("Upload failed")
      const data = await res.json()
      setAvatarUrl(data.url)
      toast({ title: "Uploaded", description: "Avatar updated" })
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  // Download a generated certificate PDF for a passed module
  const handleDownloadCertificate = async (moduleId: number, moduleTitle: string) => {
    setDownloadingId(moduleId)
    try {
      const response = await fetch("/api/certificates/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ module_id: moduleId }),
      })
      if (!response.ok) throw new Error("Failed to generate certificate")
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
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" })
    } finally {
      setDownloadingId(null)
    }
  }

  // Compute rank from number of earned certificates
  const rankInfo = (() => {
    const count = certificates.length
    if (count >= 10) return { level: "Platinum", color: "text-purple-700", badge: "bg-purple-100 text-purple-800" }
    if (count >= 6) return { level: "Gold", color: "text-yellow-700", badge: "bg-yellow-100 text-yellow-800" }
    if (count >= 3) return { level: "Silver", color: "text-gray-700", badge: "bg-gray-100 text-gray-800" }
    if (count >= 1) return { level: "Bronze", color: "text-amber-700", badge: "bg-amber-100 text-amber-800" }
    return { level: "Newcomer", color: "text-blue-700", badge: "bg-blue-100 text-blue-800" }
  })()

  // (Learning Resources removed)

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{t("profile")}</h1>
        <LanguageSwitch />
      </div>

      <div className="flex items-center gap-6">
        <div className="relative h-24 w-24 rounded-full overflow-hidden bg-muted">
          {avatarUrl ? (
            <Image src={avatarUrl} alt="avatar" fill sizes="96px" className="object-cover" />
          ) : (
            <div className="h-full w-full flex items-center justify-center text-muted-foreground">No photo</div>
          )}
        </div>
        <div>
          <Label htmlFor="avatar">{t("photo")}</Label>
          <Input
            id="avatar"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) onUpload(f)
            }}
          />
          <p className="text-xs text-muted-foreground mt-1">PNG/JPG/WEBP • Max a few MB</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">{t("name")}</Label>
          <Input id="name" {...register("name")} />
          {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">{t("email")}</Label>
          <Input id="email" type="email" {...register("email")} />
          {errors.email && <p className="text-sm text-red-600">{errors.email.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone_number">{t("phone")}</Label>
          <Input id="phone_number" placeholder="+212 ..." {...register("phone_number")} />
          {errors.phone_number && <p className="text-sm text-red-600">{errors.phone_number.message}</p>}
        </div>

        <Button type="submit" disabled={loading}>{loading ? t("saving") : t("save")}</Button>
      </form>

      {/* Achievements / Rank */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5 text-yellow-600" /> {t("achievements")}
          </CardTitle>
          <CardDescription>{t("achievementsDesc")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <div className={`text-xl font-semibold ${rankInfo.color}`}>{rankInfo.level}</div>
              <div className="text-sm text-muted-foreground">Certificates earned: {certificates.length}</div>
            </div>
            <Badge className={rankInfo.badge}>{rankInfo.level}</Badge>
          </div>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-md border p-3">
              <div className="text-xs text-muted-foreground">{t("xp")}</div>
              <div className="text-lg font-semibold">{xp}</div>
            </div>
            <div className="rounded-md border p-3">
              <div className="text-xs text-muted-foreground">{t("streak")}</div>
              <div className="text-lg font-semibold">{streak} {t("days")}</div>
            </div>
            <div className="rounded-md border p-3 flex items-center justify-between">
              <div>
                <div className="text-sm font-medium">{t("leaderboardOptIn")}</div>
                <div className="text-xs text-muted-foreground">{t("leaderboardOptInDesc")}</div>
              </div>
              <Switch checked={leaderboardOptIn} onCheckedChange={setLeaderboardOptIn} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Two-Factor Authentication (TOTP) */}
      <Card>
        <CardHeader>
          <CardTitle>Two-Factor Authentication</CardTitle>
          <CardDescription>Enhance account security with an authenticator app</CardDescription>
        </CardHeader>
        <CardContent>
          {!twoFAEnabled && !twoFASettingUp && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">Use an authenticator app (Google Authenticator, Authy, etc.)</p>
              <TurnstileCaptcha onToken={setCaptchaToken} action="2fa-setup" />
              <Button
                onClick={async () => {
                  setTwoFALoading(true)
                  try {
                    const csrf = document.cookie
                      .split(";")
                      .map((s) => s.trim())
                      .find((c) => c.startsWith("csrf-token="))
                      ?.split("=")[1]
                    const res = await fetch("/api/auth/2fa/setup", {
                      method: "POST",
                      headers: {
                        ...(csrf ? { "x-csrf-token": csrf } : {}),
                        ...(captchaToken ? { "x-captcha-token": captchaToken } : {}),
                      },
                    })
                    const data = await res.json()
                    if (!res.ok) throw new Error(data.error || "Failed to start setup")
                    setOtpAuthUrl(data.otpauthUrl)
                    setQrDataUrl(data.qrDataUrl)
                    setTwoFASettingUp(true)
                  } catch (e: any) {
                    toast({ title: "Error", description: e.message, variant: "destructive" })
                  } finally {
                    setTwoFALoading(false)
                  }
                }}
                disabled={twoFALoading}
              >
                {twoFALoading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Starting...</> : "Enable 2FA"}
              </Button>
            </div>
          )}

          {!twoFAEnabled && twoFASettingUp && (
            <div className="space-y-4">
              <p className="text-sm">Scan this QR in your authenticator app, or use the manual setup key below.</p>
              {qrDataUrl && (
                <div className="flex justify-center"><img src={qrDataUrl} alt="2FA QR" className="h-40 w-40" /></div>
              )}
              {otpAuthUrl && (
                <div className="text-xs break-all p-2 rounded bg-muted">{otpAuthUrl}</div>
              )}
              <div>
                <Label htmlFor="verify">Enter 6-digit code</Label>
                <Input id="verify" value={verifyCode} onChange={(e) => setVerifyCode(e.target.value)} placeholder="123456" inputMode="numeric" />
              </div>
              <TurnstileCaptcha onToken={setCaptchaToken} action="2fa-verify" />
              <Button
                onClick={async () => {
                  setTwoFALoading(true)
                  try {
                    const csrf = document.cookie
                      .split(";")
                      .map((s) => s.trim())
                      .find((c) => c.startsWith("csrf-token="))
                      ?.split("=")[1]
                    const res = await fetch("/api/auth/2fa/verify", {
                      method: "POST",
                      headers: {
                        "Content-Type": "application/json",
                        ...(csrf ? { "x-csrf-token": csrf } : {}),
                        ...(captchaToken ? { "x-captcha-token": captchaToken } : {}),
                      },
                      body: JSON.stringify({ code: verifyCode }),
                    })
                    const data = await res.json()
                    if (!res.ok) throw new Error(data.error || "Verification failed")
                    setBackupCodes(data.backupCodes || [])
                    setTwoFAEnabled(true)
                    toast({ title: "Enabled", description: "Two-factor authentication is now active" })
                  } catch (e: any) {
                    toast({ title: "Error", description: e.message, variant: "destructive" })
                  } finally {
                    setTwoFALoading(false)
                  }
                }}
                disabled={twoFALoading || verifyCode.length < 6}
              >
                {twoFALoading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Verifying...</> : "Verify code"}
              </Button>

              {backupCodes && backupCodes.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Backup codes (store securely, shown only once):</p>
                  <div className="grid grid-cols-2 gap-2">
                    {backupCodes.map((c) => (
                      <div key={c} className="text-xs p-2 rounded border font-mono">{c}</div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {twoFAEnabled && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">2FA is currently enabled on your account.</p>
              <div className="space-y-2">
                <Label htmlFor="pwd">Confirm password</Label>
                <Input id="pwd" type="password" value={disablePassword} onChange={(e) => setDisablePassword(e.target.value)} placeholder="Your password" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="code">Authenticator or backup code (optional)</Label>
                <Input id="code" value={disableCode} onChange={(e) => setDisableCode(e.target.value)} placeholder="123456 or BACKUPCODE" />
              </div>
              <TurnstileCaptcha onToken={setCaptchaToken} action="2fa-disable" />
              <Button
                variant="destructive"
                onClick={async () => {
                  setTwoFALoading(true)
                  try {
                    const csrf = document.cookie
                      .split(";")
                      .map((s) => s.trim())
                      .find((c) => c.startsWith("csrf-token="))
                      ?.split("=")[1]
                    const res = await fetch("/api/auth/2fa/disable", {
                      method: "POST",
                      headers: {
                        "Content-Type": "application/json",
                        ...(csrf ? { "x-csrf-token": csrf } : {}),
                        ...(captchaToken ? { "x-captcha-token": captchaToken } : {}),
                      },
                      body: JSON.stringify({ password: disablePassword, code: disableCode || undefined }),
                    })
                    const data = await res.json()
                    if (!res.ok) throw new Error(data.error || "Failed to disable 2FA")
                    setTwoFAEnabled(false)
                    setTwoFASettingUp(false)
                    setQrDataUrl("")
                    setOtpAuthUrl("")
                    setVerifyCode("")
                    setBackupCodes(null)
                    setDisablePassword("")
                    setDisableCode("")
                    toast({ title: "Disabled", description: "Two-factor authentication has been disabled" })
                  } catch (e: any) {
                    toast({ title: "Error", description: e.message, variant: "destructive" })
                  } finally {
                    setTwoFALoading(false)
                  }
                }}
                disabled={twoFALoading || disablePassword.length === 0}
              >
                {twoFALoading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Disabling...</> : "Disable 2FA"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Certificates */}
      <Card>
        <CardHeader>
          <CardTitle>{t("certificates")}</CardTitle>
          <CardDescription>{t("certificatesDesc")}</CardDescription>
        </CardHeader>
        <CardContent>
          {certificates.length > 0 ? (
            <div className="space-y-4">
              {certificates.map((c) => (
                <div key={c.id} className="flex items-center justify-between gap-4 border rounded-md p-3">
                  <div>
                    <div className="font-medium">{c.module_title}</div>
                    <div className="text-xs text-muted-foreground">{t("score")}: {c.score.toFixed(1)}% • {t("completed")}: {new Date(c.completed_at).toLocaleDateString()}</div>
                  </div>
                  <Button
                    onClick={() => handleDownloadCertificate(c.module_id, c.module_title)}
                    disabled={downloadingId === c.module_id}
                  >
                    {downloadingId === c.module_id ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" /> {t("generating")}
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4 mr-2" /> {t("download")}
                      </>
                    )}
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-sm text-muted-foreground">{t("noCerts")}</div>
          )}
        </CardContent>
      </Card>

      {/* Learning Resources removed from profile */}
    </div>
  )
}
