"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"

export default function PuzzleCode() {
  const [code, setCode] = useState<string>(`function sumEvenNumbers(arr) {
  // TODO: return the sum of even integers in arr
  return 0;
}`)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<null | {
    score: number
    maxScore: number
    passed: boolean
    results: Array<{ input: number[]; expected: number; got: any; ok: boolean }>
    error?: string
  }>(null)

  const run = async () => {
    setLoading(true)
    setResult(null)
    try {
      const res = await fetch("/api/mini-games/1/attempt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      })
      const data = await res.json()
      setResult(data)
    } catch (e: any) {
      setResult({ score: 0, maxScore: 0, passed: false, results: [], error: e?.message ?? String(e) })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="bg-white/70 dark:bg-card border border-white/30 dark:border-white/10">
      <CardHeader>
        <CardTitle>Quick Challenge: Coding Puzzle</CardTitle>
        <CardDescription>Implement sumEvenNumbers(arr). Define a function named sumEvenNumbers.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <Textarea value={code} onChange={(e) => setCode(e.target.value)} className="font-mono text-sm min-h-[180px]" />
          <div className="flex items-center gap-3">
            <Button onClick={run} disabled={loading}>{loading ? "Running..." : "Run tests"}</Button>
            {result && (
              <Badge variant={result.passed ? "default" : "secondary"}>
                {result.score}/{result.maxScore} {result.passed ? "All tests passed" : "Tests failed"}
              </Badge>
            )}
          </div>
          {result?.error && (
            <div className="text-sm text-red-600 dark:text-red-400">{result.error}</div>
          )}
          {result && result.results?.length > 0 && (
            <div className="text-sm">
              {result.results.map((r, i) => (
                <div key={i} className="flex items-center justify-between border-b border-border py-1">
                  <div>
                    <span className="text-muted-foreground">input</span> [{r.input.join(", ")}] → expected {r.expected}
                  </div>
                  <div className={r.ok ? "text-green-600" : "text-red-600"}>got {String(r.got)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
