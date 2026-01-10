import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/lib/middleware/auth'
import { executeQuerySingle } from '@/lib/database'

export const runtime = 'nodejs'

// GET /api/admin/health
export const GET = requireRole<'GET'>('admin')(async (_req: NextRequest) => {
  const started = Date.now()
  try {
    // DB ping
    let dbOk = false
    let dbLatency = null as number | null
    try {
      const t0 = Date.now()
      await executeQuerySingle<{ one: number }>('SELECT 1 AS one')
      dbOk = true
      dbLatency = Date.now() - t0
    } catch {
      dbOk = false
    }

    // SMTP configured
    const smtpConfigured = !!process.env.SMTP_HOST
    // VAPID configured
    const vapidConfigured = !!process.env.VAPID_PUBLIC_KEY && !!process.env.VAPID_PRIVATE_KEY

    const totalLatency = Date.now() - started

    return NextResponse.json({
      status: "ok",
      checks: {
        db: { ok: dbOk, latencyMs: dbLatency },
        smtp: { configured: smtpConfigured },
        vapid: { configured: vapidConfigured },
      },
      latencyMs: totalLatency,
    })
  } catch (e: any) {
    return NextResponse.json({ status: 'error', message: e?.message || 'health_error' }, { status: 500 })
  }
})
