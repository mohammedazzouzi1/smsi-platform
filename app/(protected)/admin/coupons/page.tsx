"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { BackButton } from "@/components/ui/back-button"

interface Coupon {
  id: number
  code: string
  applies_to_slug: "plus" | "pro" | null
  percent_off: number | null
  amount_off_mad: number | null
  max_redemptions: number | null
  redeem_by: string | null
  active: number | boolean
  created_at: string
}

export default function AdminCouponsPage() {
  const router = useRouter()
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Form state
  const [code, setCode] = useState("")
  const [target, setTarget] = useState<"plus" | "pro" | "">("")
  const [percentOff, setPercentOff] = useState<string>("")
  const [amountOff, setAmountOff] = useState<string>("")
  const [maxRedemptions, setMaxRedemptions] = useState<string>("")
  const [redeemBy, setRedeemBy] = useState("")
  const [active, setActive] = useState(true)

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (!userData) {
      router.push("/login")
      return
    }
    const parsed = JSON.parse(userData)
    if (parsed.role !== "admin") {
      router.push("/dashboard")
      return
    }
    load()
  }, [router])

  async function load() {
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/admin/coupons")
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to load coupons")
      setCoupons(data.coupons || [])
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load coupons")
    } finally {
      setLoading(false)
    }
  }

  async function createCoupon(singleUse = false) {
    setSaving(true)
    setError("")
    try {
      const body: any = {
        code: code.trim(),
        applies_to_slug: target || null,
        percent_off: percentOff ? Number(percentOff) : null,
        amount_off_mad: amountOff ? Number(amountOff) : null,
        max_redemptions: singleUse ? 1 : maxRedemptions ? Number(maxRedemptions) : null,
        redeem_by: redeemBy ? new Date(redeemBy).toISOString() : null,
        active,
      }
      if (!body.code) throw new Error("Code requis")
      if (body.percent_off && (body.percent_off < 0 || body.percent_off > 100)) throw new Error("% invalide")

      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to create coupon")
      // Reset form minimal
      setCode("")
      setPercentOff("")
      setAmountOff("")
      setMaxRedemptions("")
      setRedeemBy("")
      setTarget("")
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create coupon")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="container mx-auto">
        <BackButton className="mb-4" />
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Coupons</h1>
          <Link href="/admin/dashboard">
            <Button variant="outline">Admin Dashboard</Button>
          </Link>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Créer un coupon</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-3 items-center">
                  <label className="text-sm text-gray-600">Code</label>
                  <Input className="col-span-2" value={code} onChange={(e) => setCode(e.target.value)} placeholder="EX: PLUS20" />
                </div>
                <div className="grid grid-cols-3 gap-3 items-center">
                  <label className="text-sm text-gray-600">Cible</label>
                  <Select value={target} onValueChange={(v) => setTarget(v as any)}>
                    <SelectTrigger className="col-span-2">
                      <SelectValue placeholder="Plus ou Pro" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="plus">Plus</SelectItem>
                      <SelectItem value="pro">Pro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-3 gap-3 items-center">
                  <label className="text-sm text-gray-600">% Réduction</label>
                  <Input className="col-span-2" type="number" min={0} max={100} value={percentOff} onChange={(e) => setPercentOff(e.target.value)} placeholder="ex: 20" />
                </div>
                <div className="grid grid-cols-3 gap-3 items-center">
                  <label className="text-sm text-gray-600">Montant (MAD)</label>
                  <Input className="col-span-2" type="number" min={0} value={amountOff} onChange={(e) => setAmountOff(e.target.value)} placeholder="ex: 50" />
                </div>
                <div className="grid grid-cols-3 gap-3 items-center">
                  <label className="text-sm text-gray-600">Utilisations max</label>
                  <Input className="col-span-2" type="number" min={1} value={maxRedemptions} onChange={(e) => setMaxRedemptions(e.target.value)} placeholder="ex: 1 (single-use)" />
                </div>
                <div className="grid grid-cols-3 gap-3 items-center">
                  <label className="text-sm text-gray-600">Expire le</label>
                  <Input className="col-span-2" type="datetime-local" value={redeemBy} onChange={(e) => setRedeemBy(e.target.value)} />
                </div>
                <div className="flex gap-2">
                  <Button onClick={() => createCoupon(false)} disabled={saving}>Créer</Button>
                  <Button variant="outline" onClick={() => createCoupon(true)} disabled={saving}>Créer (single-use)</Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Coupons existants</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div>Chargement…</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Code</TableHead>
                      <TableHead>Cible</TableHead>
                      <TableHead>Réduction</TableHead>
                      <TableHead>Max</TableHead>
                      <TableHead>Expire le</TableHead>
                      <TableHead>Actif</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {coupons.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell>{c.code}</TableCell>
                        <TableCell>{c.applies_to_slug || "—"}</TableCell>
                        <TableCell>
                          {c.percent_off != null ? `${c.percent_off}%` : c.amount_off_mad != null ? `${Number(c.amount_off_mad).toFixed(2)} MAD` : "—"}
                        </TableCell>
                        <TableCell>{c.max_redemptions ?? "—"}</TableCell>
                        <TableCell>{c.redeem_by ? new Date(c.redeem_by).toLocaleString() : "—"}</TableCell>
                        <TableCell>{c.active ? "Yes" : "No"}</TableCell>
                      </TableRow>
                    ))}
                    {coupons.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-sm text-muted-foreground">Aucun coupon</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
