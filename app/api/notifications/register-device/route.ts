import { NextRequest, NextResponse } from 'next/server'
import { executeQuery } from '@/lib/database'
import { verifyToken, extractTokenFromHeader } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const auth = extractTokenFromHeader(req.headers.get('authorization'))
    if (!auth) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
    const payload = verifyToken(auth)
    if (!payload) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

    const body = await req.json()
    const { endpoint, keys } = body || {}
    if (!endpoint || !keys?.p256dh || !keys?.auth) {
      return NextResponse.json({ error: 'invalid_subscription' }, { status: 400 })
    }

    await executeQuery(
      'INSERT INTO user_devices (user_id, endpoint, p256dh, auth) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE p256dh=VALUES(p256dh), auth=VALUES(auth)',
      [payload.userId, endpoint, keys.p256dh, keys.auth]
    )

    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error('register-device error', e)
    return NextResponse.json({ error: 'server_error' }, { status: 500 })
  }
}
