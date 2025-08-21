import { NextResponse, type NextRequest } from "next/server"

export const runtime = "edge"

// Server-Sent Events (SSE) stream for real-time analytics (fetches overview periodically)
export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin

  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder()
      const send = (event: string, data: any) => {
        const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`
        controller.enqueue(encoder.encode(payload))
      }

      async function pushSnapshot() {
        try {
          const resp = await fetch(`${origin}/api/admin/analytics/overview`, {
            cache: "no-store",
            headers: {
              // forward auth so middleware allows the internal request
              Cookie: request.headers.get("cookie") || "",
              Authorization: request.headers.get("authorization") || "",
            },
          })
          if (!resp.ok) return
          const snapshot = await resp.json()
          // Emit structured events consumers can merge
          send("kpi", snapshot.kpis)
          send("series", { type: "replace", data: snapshot.series })
          if (snapshot.modules7d) send("modules7d", snapshot.modules7d)
          if (snapshot.traffic) send("traffic", snapshot.traffic)
        } catch (e) {
          // swallow errors to keep stream alive
        }
      }

      // Initial push then interval
      await pushSnapshot()
      const interval = setInterval(pushSnapshot, 15000)
      ;(controller as any).cleanup = () => clearInterval(interval)
    },
    cancel() {
      // cleanup if needed
    },
  })

  return new NextResponse(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  })
}
