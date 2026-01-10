"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { BackButton } from "@/components/ui/back-button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "@/hooks/use-toast"

interface ModuleItem {
  id: number
  title: string
  description: string | null
  difficulty_level: "beginner" | "intermediate" | "advanced"
  duration_minutes: number
  tier: "free" | "pro"
}

export default function AdminModulesPage() {
  const router = useRouter()
  const [modules, setModules] = useState<ModuleItem[]>([])
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState<number | null>(null)
  const [error, setError] = useState("")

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
    fetchModules()
  }, [router])

  async function fetchModules() {
    try {
      // Use admin endpoint to receive full module info including tier
      const res = await fetch("/api/admin/modules")
      if (!res.ok) throw new Error("Failed to fetch modules")
      const data = await res.json()
      setModules((data.modules || []).map((m: any) => ({
        id: m.id,
        title: m.title,
        description: m.description ?? null,
        difficulty_level: m.difficulty_level,
        duration_minutes: m.duration_minutes,
        tier: m.tier ?? "free",
      })))
    } catch (e) {
      setError("Failed to load modules")
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  async function updateTier(id: number, nextTier: "free" | "pro") {
    const prev = modules
    // optimistic update
    setModules((mods) => mods.map((m) => (m.id === id ? { ...m, tier: nextTier } : m)))
    setSavingId(id)
    try {
      const res = await fetch("/api/admin/modules", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, tier: nextTier }),
      })
      if (!res.ok) {
        throw new Error("Failed to update module tier")
      }
      toast({ title: "Saved", description: "Module tier updated." })
    } catch (err) {
      console.error(err)
      // revert on failure
      setModules(prev)
      toast({ title: "Error", description: "Could not update module tier.", variant: "destructive" as any })
    } finally {
      setSavingId(null)
    }
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading…</div>
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="container mx-auto">
        <BackButton className="mb-4" />
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Modules</h1>
          <Link href="/admin/modules/create">
            <Button>Create Module</Button>
          </Link>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((m) => (
            <Card key={m.id} className="flex flex-col">
              <CardHeader>
                <CardTitle className="text-lg flex items-center justify-between">
                  <span>{m.title}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="grow">
                <p className="text-sm text-gray-600 mb-3 line-clamp-3">{m.description || "No description"}</p>
                <div className="text-sm text-gray-500 mb-4">
                  {m.difficulty_level} • {m.duration_minutes} min
                </div>

                <div className="flex items-center gap-2 mb-4">
                  <span className="text-sm text-gray-600">Tier:</span>
                  <Select
                    value={m.tier}
                    onValueChange={(val) => updateTier(m.id, val as "free" | "pro")}
                    disabled={savingId === m.id}
                  >
                    <SelectTrigger size="sm" className="min-w-[130px]">
                      <SelectValue placeholder="Select tier" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="free">Free</SelectItem>
                      <SelectItem value="pro">Pro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Link href={`/modules/${m.id}`}>
                  <Button variant="outline">View</Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>

        {modules.length === 0 && <div className="text-gray-500">No modules found.</div>}
      </div>
    </div>
  )
}
