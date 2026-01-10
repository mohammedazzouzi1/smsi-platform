import { NextResponse, type NextRequest } from "next/server"

// Phase 1 stub scorer for the built-in puzzle (id=1)
// Expects body: { code: string }
export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id: idStr } = await ctx.params
    const id = Number.parseInt(idStr)
    const body = await req.json().catch(() => ({})) as { code?: string }
    const code = (body?.code ?? "").toString()

    if (!id || id !== 1) {
      return NextResponse.json({ error: "Mini-game not found" }, { status: 404 })
    }
    if (!code || code.length > 8000) {
      return NextResponse.json({ error: "Missing or too large 'code'" }, { status: 400 })
    }

    // Tests (must mirror GET /api/mini-games)
    const tests = [
      { input: [1, 2, 3, 4], expected: 6 },
      { input: [0, -2, 5], expected: -2 },
      { input: [2, 2, 2, 2], expected: 8 },
      { input: [1, 3, 5], expected: 0 },
    ] as const

    // Build a sandboxed function; no external access
    let fn: ((arr: number[]) => number) | null = null
    try {
      // The user should export a function named sumEvenNumbers
      // We construct an isolated Function scope
      // eslint-disable-next-line no-new-func
      const wrapped = new Function(`${code}; return typeof sumEvenNumbers === 'function' ? sumEvenNumbers : null;`)
      fn = wrapped()
    } catch (e: any) {
      return NextResponse.json({
        score: 0,
        maxScore: tests.length,
        passed: false,
        results: [],
        error: `Compilation error: ${e?.message ?? e}`,
      })
    }

    if (typeof fn !== 'function') {
      return NextResponse.json({
        score: 0,
        maxScore: tests.length,
        passed: false,
        results: [],
        error: "Function 'sumEvenNumbers' not found. Please define it.",
      })
    }

    const results: Array<{ input: number[]; expected: number; got: any; ok: boolean }> = []
    let score = 0
    for (const t of tests) {
      let got: any
      let ok = false
      try {
        got = fn!(t.input as unknown as number[])
        ok = Object.is(got, t.expected)
      } catch (e: any) {
        got = `Runtime error: ${e?.message ?? e}`
        ok = false
      }
      if (ok) score += 1
      results.push({ input: t.input as unknown as number[], expected: t.expected, got, ok })
    }

    const maxScore = tests.length
    const passed = score === maxScore

    // Phase 1: no persistence; just return result
    return NextResponse.json({ score, maxScore, passed, results })
  } catch (error: any) {
    return NextResponse.json({ error: error?.message ?? 'Unexpected error' }, { status: 500 })
  }
}
