"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { BackButton } from "@/components/ui/back-button"
import { Input } from "@/components/ui/input"

interface Plan {
  id: number
  name: string
  slug: string
  price_mad: number
  billing_interval: "month" | "year"
  features?: any
  effective_price_mad?: number
}

export default function SubscriptionPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [plans, setPlans] = useState<Plan[]>([])
  const [current, setCurrent] = useState<{ plan?: Plan; status?: string; trial_start?: string | null; trial_end?: string | null } | null>(null)
  const [savingSlug, setSavingSlug] = useState<string | null>(null)
  const [interval, setInterval] = useState<"month" | "year">("month")
  const [daysLeft, setDaysLeft] = useState<number | null>(null)
  const [eligibleForTrial, setEligibleForTrial] = useState<boolean>(false)
  const [couponCode, setCouponCode] = useState<string>("")
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null)
  const [applying, setApplying] = useState<boolean>(false)

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (!userData) {
      router.push("/login")
      return
    }
    load()
  }, [router])

  const load = async () => {
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/subscriptions/me", { credentials: "include" })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to load subscription")
      setPlans(data.plans || [])
      setCurrent(data.subscription || null)
      setDaysLeft(typeof data.days_left === "number" ? data.days_left : null)
      setEligibleForTrial(Boolean(data.eligible_for_trial))
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load subscription")
    } finally {
      setLoading(false)
    }
  }

  const applyCoupon = async () => {
    setError("")
    setApplying(true)
    try {
      const code = couponCode.trim()
      if (!code) {
        setError("Veuillez saisir un code coupon valide.")
        return
      }
      const res = await fetch(`/api/plans?couponCode=${encodeURIComponent(code)}`)
      const data = await res.json()
      if (!res.ok || data?.coupon?.valid !== true) {
        setError("Coupon invalide ou expiré.")
        return
      }
      setPlans(data.plans || [])
      setAppliedCoupon(code)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Impossible d'appliquer le coupon")
    } finally {
      setApplying(false)
    }
  }

  const choosePlan = async (slug: string) => {
    setError("")
    setSavingSlug(slug)
    try {
      const body: any = { planSlug: slug, interval }
      if (appliedCoupon) body.couponCode = appliedCoupon
      const res = await fetch("/api/subscriptions/change", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to change plan")
      setCurrent(data.subscription || null)
      // Refresh to ensure state consistency
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to change plan")
    } finally {
      setSavingSlug(null)
    }
  }

  const startTrial = async () => {
    setError("")
    setSavingSlug("pro")
    try {
      const res = await fetch("/api/subscriptions/change", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planSlug: "pro", interval, startTrial: true }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to start trial")
      setCurrent(data.subscription || null)
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to start trial")
    } finally {
      setSavingSlug(null)
    }
  }

  const formatPrice = (amount: number) => `${amount.toFixed(2)} MAD ${interval === "year" ? "/an" : "/mois"}`

  const computeOriginal = (p: Plan) => {
    const base = Number(p.price_mad) || 0
    return interval === "year" ? base * 12 : base
  }
  const computeEffective = (p: Plan) => {
    const base = typeof p.effective_price_mad === "number" ? p.effective_price_mad : Number(p.price_mad) || 0
    return interval === "year" ? base * 12 : base
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6">
        <BackButton className="mb-4" />
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Subscription</h1>
          <div className="flex gap-2">
            <Button variant={interval === "month" ? "default" : "outline"} onClick={() => setInterval("month")}>Mensuel</Button>
            <Button variant={interval === "year" ? "default" : "outline"} onClick={() => setInterval("year")}>Annuel</Button>
          </div>
        </div>

        {current?.status === "trialing" && (
          <div className="mb-4">
            <Alert>
              <AlertDescription>
                Essai Pro en cours{typeof daysLeft === "number" ? ` — ${daysLeft} jour${daysLeft === 1 ? "" : "s"} restant${daysLeft === 1 ? "" : "s"}` : ""}.
              </AlertDescription>
            </Alert>
          </div>
        )}

        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="mb-6 flex flex-col md:flex-row md:items-center gap-3">
          {current?.plan ? (
            <div className="text-sm text-muted-foreground">
              Plan actuel: <Badge variant="outline" className="ml-1">{current.plan.name}</Badge>
              {current?.status === "trialing" && <Badge variant="outline" className="ml-2">Trial</Badge>}
            </div>
          ) : (
            <div className="text-sm text-muted-foreground">Aucun plan actif</div>
          )}

          <div className="md:ml-auto flex gap-2 items-center">
            <Input
              placeholder="Code promo"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              className="w-[180px]"
            />
            <Button variant="outline" onClick={applyCoupon} disabled={applying}>
              {applying ? "Application…" : appliedCoupon ? `Appliqué: ${appliedCoupon}` : "Appliquer"}
            </Button>
            {appliedCoupon && (
              <Button
                variant="ghost"
                onClick={() => {
                  setAppliedCoupon(null)
                  setCouponCode("")
                  // Reload base plans without coupon
                  load()
                }}
              >
                Retirer
              </Button>
            )}
          </div>
        </div>

        {loading ? (
          <div>Chargement…</div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {plans.map((p) => {
              const original = computeOriginal(p)
              const effective = computeEffective(p)
              const discounted = effective < original
              return (
                <Card key={p.slug} className="bg-card border border-border">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>{p.name}</span>
                      {current?.plan?.slug === p.slug && <Badge variant="outline">Actif</Badge>}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-2">
                      {discounted ? (
                        <div className="text-3xl font-bold">
                          <span className="line-through text-muted-foreground mr-2 text-xl">{formatPrice(original)}</span>
                          <span>{formatPrice(effective)}</span>
                        </div>
                      ) : (
                        <div className="text-3xl font-bold">{formatPrice(original)}</div>
                      )}
                    </div>
                    <ul className="text-sm text-muted-foreground space-y-1 mb-4">
                      {(Array.isArray(p.features) ? p.features : []).map((f: any, i: number) => (
                        <li key={i}>• {String(f)}</li>
                      ))}
                    </ul>
                    <div className="flex flex-col gap-2">
                      <Button
                        className="w-full"
                        disabled={savingSlug === p.slug}
                        onClick={() => choosePlan(p.slug)}
                      >
                        {savingSlug === p.slug ? "Enregistrement…" : current?.plan?.slug === p.slug ? "Sélectionné" : "Choisir"}
                      </Button>
                      {p.slug === "pro" && eligibleForTrial && current?.status !== "trialing" && (
                        <Button
                          variant="outline"
                          className="w-full"
                          disabled={savingSlug === "pro"}
                          onClick={startTrial}
                        >
                          Démarrer l’essai 7 jours
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}

        <div className="mt-8 text-sm text-muted-foreground">
          Besoin d'aide ? <Link href="/dashboard/profile" className="text-blue-600 hover:underline">Contact</Link>
        </div>
      </div>
    </div>
  )
}
