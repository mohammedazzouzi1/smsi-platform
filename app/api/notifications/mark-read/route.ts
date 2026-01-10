import { NextRequest, NextResponse } from 'next/server'
import { markNotificationsRead } from '@/lib/notifications'
import { verifyToken, extractTokenFromHeader } from '@/lib/auth'

export async function POST(req: NextRequest) {
  const auth = extractTokenFromHeader(req.headers.get('authorization'))
  if (!auth) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  const payload = verifyToken(auth)
  if (!payload) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  const { ids } = await req.json()
  if (!Array.isArray(ids)) return NextResponse.json({ error: 'invalid' }, { status: 400 })
  await markNotificationsRead(payload.userId, ids)
  return NextResponse.json({ ok: true })
}
