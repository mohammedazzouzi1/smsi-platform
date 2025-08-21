import { NextResponse } from "next/server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

// Simple server-side QR proxy to avoid hotlink/referrer blocking
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const data = searchParams.get("data") || ""
    const sizeParam = searchParams.get("size") || "100"
    const size = Math.max(50, Math.min(512, Number(sizeParam) || 100))

    if (!data) return NextResponse.json({ error: "Missing data" }, { status: 400 })

    // Prefer quickchart (reliable), fallback to qrserver
    const providers = [
      `https://quickchart.io/qr?size=${size}&text=${encodeURIComponent(data)}`,
      `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(data)}`,
    ]

    let resp: Response | null = null
    for (const url of providers) {
      try {
        const r = await fetch(url, {
          // Avoid passing client referrer/cookies
          headers: { "User-Agent": "smsi-platform/qr-proxy" },
          cache: "no-store",
        })
        if (r.ok) {
          resp = r
          break
        }
        // eslint-disable-next-line no-console
        console.warn("QR provider non-200:", url, r.status)
      } catch (_) {
        // try next
      }
    }

    if (!resp) return NextResponse.json({ error: "QR provider unavailable" }, { status: 502 })

    const buf = Buffer.from(await resp.arrayBuffer())
    return new NextResponse(buf, {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=300", // 5 minutes
      },
    })
  } catch (e) {
    return NextResponse.json({ error: "QR generation failed" }, { status: 500 })
  }
}
