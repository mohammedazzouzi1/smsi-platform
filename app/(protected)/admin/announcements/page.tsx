"use client"

import React, { useState } from "react"
import Link from "next/link"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { BackButton } from "@/components/ui/back-button"

export default function AdminAnnouncementsPage() {
  const [title, setTitle] = useState("")
  const [body, setBody] = useState("")
  const [sendPush, setSendPush] = useState(true)
  const [userIdsCsv, setUserIdsCsv] = useState("")
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)
    setError(null)
    try {
      const userIds = userIdsCsv
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => Number.parseInt(s))
        .filter((n) => Number.isFinite(n))

      const res = await fetch("/api/admin/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, body, sendPush, userIds: userIds.length ? userIds : undefined }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || "Request failed")
      setMessage(`Annonce envoyée à ${data.count} utilisateur(s).`)
      setTitle("")
      setBody("")
      setUserIdsCsv("")
    } catch (e: any) {
      setError(e?.message || "Erreur inconnue")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <BackButton label="Retour" />
        <Link href="/admin/dashboard">
          <Button variant="outline" size="sm">Aller au Dashboard</Button>
        </Link>
      </div>
      <h1 className="text-2xl font-semibold">Annonces (Admin)</h1>
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="title">Titre</Label>
          <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Titre de l'annonce" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="body">Message</Label>
          <Textarea id="body" value={body} onChange={(e) => setBody(e.target.value)} placeholder="Contenu de l'annonce" rows={6} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="userIds">Cibler des utilisateurs (IDs séparés par des virgules) — optionnel</Label>
          <Input id="userIds" value={userIdsCsv} onChange={(e) => setUserIdsCsv(e.target.value)} placeholder="ex: 1,2,3" />
          <p className="text-sm text-muted-foreground">Laisser vide pour tous les utilisateurs.</p>
        </div>
        <div className="flex items-center space-x-2">
          <Switch id="sendPush" checked={sendPush} onCheckedChange={setSendPush} />
          <Label htmlFor="sendPush">Envoyer aussi en notification push</Label>
        </div>
        <div className="flex gap-3">
          <Button type="submit" disabled={loading}>{loading ? "Envoi..." : "Envoyer l'annonce"}</Button>
        </div>
        {message && <p className="text-green-600 text-sm">{message}</p>}
        {error && <p className="text-red-600 text-sm">{error}</p>}
      </form>
    </div>
  )
}
