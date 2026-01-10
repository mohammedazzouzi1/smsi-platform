import { NextRequest, NextResponse } from 'next/server'
import { getRecommendations } from '@/lib/recommendations'
import { verifyToken, extractTokenFromHeader } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const auth = extractTokenFromHeader(req.headers.get('authorization'))
  if (!auth) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  const payload = verifyToken(auth)
  if (!payload) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  const url = new URL(req.url)
  const limit = Number(url.searchParams.get('limit') || '5')
  const items = await getRecommendations(payload.userId, Math.min(Math.max(limit, 1), 10))
  return NextResponse.json({ items })
}
