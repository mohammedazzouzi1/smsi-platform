import { NextRequest, NextResponse } from 'next/server'
import { listUnreadNotifications } from '@/lib/notifications'
import { authenticateRequest } from '@/lib/middleware/auth'

export const runtime = 'nodejs'

export async function GET(req: NextRequest) {
  const auth = await authenticateRequest(req)
  if (!auth.success || !auth.user) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  const items = await listUnreadNotifications(auth.user.userId)
  return NextResponse.json({ items })
}
