import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/lib/middleware/auth'

export const runtime = 'nodejs'

// GET /api/security/sessions - list active sessions for current user (stub)
export const GET = requireRole<'GET'>('user')(async (req: NextRequest) => {
  // TODO: replace with DB-backed sessions listing
  // For now, return the current UA as a single active session placeholder
  const ua = req.headers.get('user-agent') || 'Unknown'
  return NextResponse.json({
    items: [
      {
        id: 'current',
        user_agent: ua,
        ip: req.headers.get('x-forwarded-for') || '127.0.0.1',
        created_at: new Date().toISOString(),
        last_seen_at: new Date().toISOString(),
        current: true,
      },
    ],
  })
})

// DELETE /api/security/sessions (all) or /api/security/sessions?id=xyz (single) - stub
export const DELETE = requireRole<'DELETE'>('user')(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')
  // TODO: revoke session(s) in DB
  return NextResponse.json({ ok: true, revoked: id ? [id] : 'all_except_current' })
})
