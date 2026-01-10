import { NextRequest, NextResponse } from 'next/server'
import { executeQuery } from '@/lib/database'
import { requireRole } from '@/lib/middleware/auth'
import { createNotification, sendPushToUser } from '@/lib/notifications'

export const runtime = 'nodejs'

// POST /api/admin/announcements
// Body: { title: string; body: string; sendPush?: boolean; userIds?: number[] }
export const POST = requireRole<'POST'>('admin')(async (req: NextRequest) => {
  try {
    const { title, body, sendPush = true, userIds } = await req.json().catch(() => ({})) as {
      title?: string
      body?: string
      sendPush?: boolean
      userIds?: number[]
    }

    if (!title || !body) {
      return NextResponse.json({ error: 'missing_fields' }, { status: 400 })
    }

    // Determine target users
    let targets: { id: number }[] = []
    if (Array.isArray(userIds) && userIds.length > 0) {
      targets = userIds.map((id) => ({ id: Number(id) })).filter((u) => !!u.id)
    } else {
      // All users by default
      targets = await executeQuery<{ id: number }>('SELECT id FROM users')
    }

    // Create notifications and optionally send push
    for (const u of targets) {
      await createNotification({ userId: u.id, type: 'announcement', title, body })
      if (sendPush) {
        await sendPushToUser(u.id, {
          title,
          body,
          tag: 'announcement',
          data: { type: 'announcement' },
        })
      }
    }

    return NextResponse.json({ ok: true, count: targets.length })
  } catch (e: any) {
    console.error('admin announcements error', e)
    return NextResponse.json({ error: 'server_error', message: e?.message }, { status: 500 })
  }
})
