import { NextResponse, type NextRequest } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { content, language = "fr" } = await request.json()
    if (!content || typeof content !== "string") {
      return NextResponse.json({ error: "content string required" }, { status: 400 })
    }

    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
      // Fallback stub in absence of API key
      const stub = content.length > 240 ? content.slice(0, 240) + "…" : content
      return NextResponse.json({ summary: stub, provider: "stub" })
    }

    // Lightweight summarize prompt
    const resp = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: `Tu es un assistant qui résume des contenus pédagogiques de cybersécurité en ${language}.` },
          { role: "user", content: `Résume clairement et brièvement:\n\n${content}` },
        ],
        temperature: 0.3,
        max_tokens: 220,
      }),
    })

    if (!resp.ok) {
      const err = await resp.text()
      console.error("openai error", err)
      return NextResponse.json({ error: "AI provider error" }, { status: 502 })
    }

    const data = await resp.json()
    const summary = data.choices?.[0]?.message?.content || ""
    return NextResponse.json({ summary, provider: "openai" })
  } catch (e) {
    console.error("summarize error", e)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
