import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/lib/middleware/auth'
import { executeQuery } from '@/lib/database'

export const runtime = 'nodejs'

// GET /api/admin/announcements/history
// Returns grouped recent announcements summary
export const GET = requireRole<'GET'>('admin')(async (_req: NextRequest) => {
  try {
    const items = await executeQuery<{
      title: string
      body: string
      recipients: number
      read_count: number
      first_created: string
      last_created: string
    }>(
      `SELECT 
         title,
         body,
         COUNT(*) AS recipients,
         SUM(CASE WHEN read_at IS NOT NULL THEN 1 ELSE 0 END) AS read_count,
         MIN(created_at) AS first_created,
         MAX(created_at) AS last_created
       FROM notifications
       WHERE type = 'announcement'
       GROUP BY title, body
       ORDER BY last_created DESC
       LIMIT 10`
    )

    return NextResponse.json({ items })
  } catch (e: any) {
    console.error('announcements history error', e)
    return NextResponse.json({ error: 'server_error', message: e?.message }, { status: 500 })
  }
})
