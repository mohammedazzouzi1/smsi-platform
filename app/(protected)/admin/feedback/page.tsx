"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { BackButton } from "@/components/ui/back-button"
import { Button } from "@/components/ui/button"

interface FeedbackItem {
  id: number
  rating: number
  comment: string | null
  created_at: string
  user_id: number
  email: string
  module_id: number
  module_title: string
}

export default function AdminFeedbackPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [items, setItems] = useState<FeedbackItem[]>([])
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [total, setTotal] = useState(0)
  const [q, setQ] = useState("")
  const [moduleId, setModuleId] = useState<string>("")
  const [userId, setUserId] = useState<string>("")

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
    // initial fetch
    fetchData(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router])

  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / pageSize)), [total, pageSize])

  async function fetchData(targetPage = page) {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      params.set("page", String(targetPage))
      params.set("pageSize", String(pageSize))
      if (q.trim()) params.set("q", q.trim())
      if (moduleId.trim()) params.set("moduleId", moduleId.trim())
      if (userId.trim()) params.set("userId", userId.trim())

      const res = await fetch(`/api/admin/feedback?${params.toString()}`, { cache: "no-store" })
      if (!res.ok) throw new Error("fetch_error")
      const json = await res.json()
      setItems(json.items || [])
      setPage(json.page || targetPage)
      setPageSize(json.pageSize || pageSize)
      setTotal(json.total || 0)
      setError("")
    } catch (e) {
      console.error(e)
      setError("Failed to load feedback")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-6">
      <div className="container mx-auto space-y-6">
        <BackButton className="mb-2" />
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Feedback (Admin)</h1>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-gray-200 text-base">Filtres</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-4 gap-3">
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Recherche (email, module, commentaire)"
                className="w-full px-3 py-2 rounded bg-gray-800 border border-gray-700 outline-none"
              />
              <input
                value={moduleId}
                onChange={(e) => setModuleId(e.target.value)}
                placeholder="Module ID"
                className="w-full px-3 py-2 rounded bg-gray-800 border border-gray-700 outline-none"
              />
              <input
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="User ID"
                className="w-full px-3 py-2 rounded bg-gray-800 border border-gray-700 outline-none"
              />
              <div className="flex gap-2">
                <Button
                  className="px-3 py-2 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-sm"
                  onClick={() => fetchData(1)}
                >
                  Appliquer
                </Button>
                <Button
                  variant="outline"
                  className="px-3 py-2 text-sm border-gray-700"
                  onClick={() => {
                    setQ(""); setModuleId(""); setUserId(""); fetchData(1)
                  }}
                >
                  Réinitialiser
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle>Liste des feedbacks</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="py-12 text-center text-gray-400">Chargement…</div>
            ) : (
              <div className="overflow-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-gray-400">
                      <th className="py-2 pr-4">Date</th>
                      <th className="py-2 pr-4">Utilisateur</th>
                      <th className="py-2 pr-4">Module</th>
                      <th className="py-2 pr-4">Note</th>
                      <th className="py-2 pr-4">Commentaire</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((f) => (
                      <tr key={f.id} className="border-t border-gray-800">
                        <td className="py-2 pr-4">{new Date(f.created_at).toLocaleString()}</td>
                        <td className="py-2 pr-4">{f.email} (#{f.user_id})</td>
                        <td className="py-2 pr-4">{f.module_title} (#{f.module_id})</td>
                        <td className="py-2 pr-4">{f.rating}/5</td>
                        <td className="py-2 pr-4 max-w-[420px] truncate" title={f.comment || undefined}>
                          {f.comment || "—"}
                        </td>
                      </tr>
                    ))}
                    {items.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-gray-500">Aucun résultat</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            <div className="flex items-center justify-between mt-4 text-sm text-gray-400">
              <div>
                Page {page} / {totalPages} • {total} éléments
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="border-gray-700"
                  disabled={page <= 1 || loading}
                  onClick={() => { const p = Math.max(1, page - 1); fetchData(p) }}
                >
                  Précédent
                </Button>
                <Button
                  variant="outline"
                  className="border-gray-700"
                  disabled={page >= totalPages || loading}
                  onClick={() => { const p = Math.min(totalPages, page + 1); fetchData(p) }}
                >
                  Suivant
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
