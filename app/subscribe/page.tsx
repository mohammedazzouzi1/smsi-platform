"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { BackButton } from "@/components/ui/back-button"
import { ThemeToggle } from "@/components/theme-toggle"
import { Shield } from "lucide-react"
import { GalaxyBackground } from "@/components/ui/galaxy-background"

interface Plan {
  id: number
  name: string
  slug: string
  price_mad: number
  billing_interval: "month" | "year"
  features?: any
}

export default function SubscribePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [plans, setPlans] = useState<Plan[]>([])
  const [interval, setInterval] = useState<"month" | "year">("month")
  const [selected, setSelected] = useState<string | null>(null)

  useEffect(() => {
    loadPlans()
  }, [])

  const loadPlans = async () => {
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/plans", { cache: "no-store" })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to load plans")
      const arr: Plan[] = data.plans || []
      setPlans(arr)
      if (!selected && arr.length) {
        const plus = arr.find((p) => p.slug === "plus")
        setSelected((plus ? plus.slug : arr[0].slug) || null)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load plans")
    } finally {
      setLoading(false)
    }
  }

  const priceLabel = (p: Plan) => {
    const priceNum = Number(p.price_mad) || 0
    const per = interval === "year" ? "/an" : "/mois"
    const mad = interval === "year" ? priceNum * 12 : priceNum
    return `${mad.toFixed(2)} MAD ${per}`
  }

  const planMeta = (slug: string) => {
    switch (slug) {
      case "free":
        return { emoji: "🟢", color: "text-green-600", ring: "ring-green-200", border: "border-green-300", accent: "from-green-50 to-transparent" }
      case "plus":
        return { emoji: "🔵", color: "text-blue-600", ring: "ring-blue-200", border: "border-blue-300", accent: "from-blue-50 to-transparent" }
      case "pro":
        return { emoji: "🟣", color: "text-purple-600", ring: "ring-purple-200", border: "border-purple-300", accent: "from-purple-50 to-transparent" }
      default:
        return { emoji: "⚪", color: "text-foreground", ring: "ring-gray-200", border: "border-border", accent: "from-muted to-transparent" }
    }
  }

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

  const groupFeatures = (features: any[]): { title: string; items: string[] }[] => {
    const list = (Array.isArray(features) ? features : []).map(String)
    // Simple heuristic grouping for nicer layout
    return [
      { title: "Inclus", items: list.slice(0, 3) },
      { title: "Et aussi", items: list.slice(3, 8) },
    ].filter((g) => g.items.length > 0)
  }

  const continueRegister = (slug?: string) => {
    const useSlug = slug || selected || plans[0]?.slug
    if (!useSlug) return
    router.push(`/register?planSlug=${encodeURIComponent(useSlug)}&planInterval=${interval}`)
  }

  const isRecommended = (slug?: string) => slug === "plus"

  return (
    <div className="min-h-screen bg-background">
      {/* Header with logo and theme toggle */}
      <header className="border-b border-border bg-white/60 dark:bg-card/50 backdrop-blur-md">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Shield className="h-6 w-6 text-blue-600" />
            <span className="text-sm font-semibold text-foreground">SMSI Platform</span>
          </div>
          <ThemeToggle />
        </div>
      </header>
      {/* Galaxy background section */}
      <section className="relative py-10 px-4 overflow-hidden min-h-[calc(100vh-64px)]">
        <GalaxyBackground imageUrl="/bg-wave.jpg" />
        {/* Purple wave SVG background (no external image) */}
        <div aria-hidden="true" className="absolute inset-0 -z-10 pointer-events-none">
          {/* Dark base */}
          <div className="absolute inset-0 bg-[#0b0b12]" />
          {/* Vignette */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.65),transparent_60%)]" />
          {/* Wave SVG */}
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" role="presentation">
            <defs>
              <linearGradient id="waveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#6D28D9" stopOpacity="0.35" />
                <stop offset="50%" stopColor="#A855F7" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#EC4899" stopOpacity="0.9" />
              </linearGradient>
              <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="24" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {/* Back soft wave */}
            <path d="M0,620 C240,520 420,540 720,600 C1020,660 1200,640 1440,560 L1440,900 L0,900 Z" fill="url(#waveGrad)" opacity="0.35" filter="url(#glow)" />
            {/* Main bright wave */}
            <path d="M0,560 C260,480 460,500 720,560 C980,620 1180,600 1440,520" stroke="url(#waveGrad)" strokeWidth="22" fill="none" filter="url(#glow)" />
            {/* Front soft wave */}
            <path d="M0,630 C280,560 480,570 720,620 C960,670 1160,650 1440,590 L1440,900 L0,900 Z" fill="url(#waveGrad)" opacity="0.22" filter="url(#glow)" />
          </svg>
          {/* Subtle star texture */}
          <div className="absolute inset-0 opacity-20 mix-blend-screen">
            <div className="h-full w-full bg-[radial-gradient(white_1px,transparent_1px)] [background-size:3px_3px]" />
          </div>
        </div>

        {/* Foreground content container */}
        <div className="mx-auto w-full max-w-7xl relative z-10">
          {/* Top header */}
          <div className="flex items-center justify-between mb-8">
            <BackButton label="Retour" fallbackHref="/" />
            <div className="inline-flex rounded-md border p-1 bg-white/10 backdrop-blur-md border-white/20 dark:border-white/10">
              <Button size="sm" variant={interval === "month" ? "default" : "ghost"} onClick={() => setInterval("month")}>Mensuel</Button>
              <Button size="sm" variant={interval === "year" ? "default" : "ghost"} onClick={() => setInterval("year")}>Annuel</Button>
            </div>
          </div>

          {/* Centered title */}
          <div className="text-center mb-10">
            <h1 className="text-4xl font-extrabold tracking-tight mb-2">Trouvez l'offre faite pour vous</h1>
            <p className="text-muted-foreground">Vous pouvez annuler à tout moment. Changez de plan quand vous voulez.</p>
          </div>

          {error && (
            <Alert variant="destructive" className="mb-6 max-w-3xl mx-auto">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {loading ? (
            <div className="text-center">Chargement…</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {plans.map((p, idx) => {
                const sel = selected === p.slug
                const meta = planMeta(p.slug)
                const groups = groupFeatures(p.features as any[])
                const recommended = isRecommended(p.slug)
                // Put recommended plan in the middle on md+
                const order = recommended ? "md:order-2" : idx === 0 ? "md:order-1" : "md:order-3"
                return (
                  <Card
                    key={p.slug}
                    aria-selected={sel}
                    className={`relative h-full border transition shadow-[0_12px_48px_rgba(0,0,0,0.45)] backdrop-blur-2xl bg-white/15 dark:bg-white/5 ${
                      sel ? `${meta.border} ${meta.ring} ring-2` : "border-white/25 dark:border-white/10"
                    } ${order} ${recommended ? "md:scale-[1.02]" : ""}`}
                    onClick={() => setSelected(p.slug)}
                  >
                    {/* Accent background */}
                    <div className={`pointer-events-none absolute inset-0 bg-gradient-to-b ${meta.accent} opacity-40 rounded-2xl`} />

                    {/* Ribbon for recommended */}
                    {recommended && (
                      <div className="absolute -top-3 right-4 z-10">
                        <span className="rounded-full bg-purple-600 text-white text-xs px-3 py-1 shadow">Recommandé</span>
                      </div>
                    )}

                    <CardHeader className="relative z-10">
                      <CardTitle className="flex items-center justify-between w-full">
                        <span className="flex items-center gap-2">
                          <span className="text-lg" aria-hidden>{meta.emoji}</span>
                          <span>{p.name}</span>
                        </span>
                        {p.slug === "free" && <Badge variant="outline">Gratuit</Badge>}
                      </CardTitle>
                    </CardHeader>

                    <CardContent className="relative z-10 flex flex-col h-full">
                      <div className={`text-4xl font-extrabold mb-1 ${meta.color}`}>{priceLabel(p)}</div>
                      <div className="text-xs text-muted-foreground mb-5">Facturé {interval === "year" ? "annuellement" : "mensuellement"}</div>
                      <p className="text-sm text-muted-foreground mb-5">{planDesc(p.slug)}</p>

                      {/* Grouped features */}
                      <div className="grid gap-4 mb-6">
                        {groups.map((g, i) => (
                          <div key={`${p.slug}-g-${i}`}> 
                            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">{g.title}</div>
                            <ul className="space-y-2 text-sm">
                              {g.items.map((f, j) => (
                                <li key={`${p.slug}-f-${i}-${j}`} className="flex items-start gap-2">
                                  <span className="mt-1 text-green-600">✔</span>
                                  <span className="text-foreground/90">{f}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>

                      <div className="mt-auto grid grid-cols-1 gap-2">
                        <Button
                          size="lg"
                          variant={sel ? "default" : "outline"}
                          className="backdrop-blur-md"
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelected(p.slug)
                          }}
                        >
                          {sel ? "Sélectionné" : "Sélectionner"}
                        </Button>
                        <Button
                          size="lg"
                          className="backdrop-blur-md"
                          onClick={(e) => {
                            e.stopPropagation()
                            continueRegister(p.slug)
                          }}
                        >
                          Commencer
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}

          {/* Footer CTA */}
          <div className="mt-10 text-center">
            <Button size="lg" onClick={() => continueRegister()} disabled={!selected && plans.length === 0}>
              Continuer vers l'inscription
            </Button>
            <p className="text-sm text-muted-foreground mt-6">
              Déjà un compte ? <Link href="/login" className="text-blue-600 hover:underline">Se connecter</Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
