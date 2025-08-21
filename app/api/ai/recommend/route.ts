import { NextResponse, type NextRequest } from "next/server"
import { ResultModel } from "@/lib/models/Result"
import { executeQuery } from "@/lib/database"

// Simple heuristic recommender (MVP): suggest not-completed modules, prioritize beginner/intermediate
export async function POST(request: NextRequest) {
  try {
    const { userId } = await request.json()
    if (!userId) return NextResponse.json({ error: "userId required" }, { status: 400 })

    const completed = new Set((await ResultModel.findByUserId(Number(userId))).map((r) => r.module_id))
    const modules = await executeQuery<any>(
      `SELECT id, title, description, difficulty_level FROM modules WHERE is_active = TRUE ORDER BY created_at ASC`,
    )

    const scored = modules
      .filter((m) => !completed.has(m.id))
      .map((m: any) => ({
        ...m,
        score: m.difficulty_level === "beginner" ? 1.0 : m.difficulty_level === "intermediate" ? 0.8 : 0.6,
      }))
      .sort((a: any, b: any) => b.score - a.score)
      .slice(0, 5)

    return NextResponse.json({ recommendations: scored })
  } catch (e) {
    console.error("recommend error", e)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
