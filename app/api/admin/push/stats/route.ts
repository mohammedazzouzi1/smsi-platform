import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/lib/middleware/auth'
import { executeQuery, executeQuerySingle } from '@/lib/database'

export const runtime = 'nodejs'

// GET /api/admin/push/stats
export const GET = requireRole<'GET'>('admin')(async (_req: NextRequest) => {
  let devicesTotal = 0
  let usersWithDevices = 0
  let last7d: Array<{ day: string; devices: number; new_users_with_devices: number }> = []
  let ann: { recipients: number; reads: number } = { recipients: 0, reads: 0 }

  let warnings: string[] = []

  // user_devices totals
  try {
    const row = await executeQuerySingle<{ c: number }>(
      'SELECT COUNT(*) AS c FROM user_devices'
    )
    devicesTotal = row?.c ?? 0
  } catch (e: any) {
    console.error('push stats devicesTotal error', e)
    warnings.push('devices_total_unavailable')
  }

  // distinct users with devices
  try {
    const row = await executeQuerySingle<{ c: number }>(
      'SELECT COUNT(DISTINCT user_id) AS c FROM user_devices'
    )
    usersWithDevices = row?.c ?? 0
  } catch (e: any) {
    console.error('push stats usersWithDevices error', e)
    warnings.push('users_with_devices_unavailable')
  }

  // last 7 days aggregation
  try {
    last7d = await executeQuery<{
      day: string
      devices: number
      new_users_with_devices: number
    }>(
      `SELECT DATE(created_at) AS day, COUNT(*) AS devices,
             COUNT(DISTINCT user_id) AS new_users_with_devices
       FROM user_devices
       WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
       GROUP BY DATE(created_at)
       ORDER BY day DESC`
    )
  } catch (e: any) {
    console.error('push stats last7d error', e)
    warnings.push('last7d_unavailable')
  }

  // announcement reads (30d)
  try {
    const row = await executeQuerySingle<{ recipients: number; reads: number }>(
      `SELECT
         COUNT(*) AS recipients,
         SUM(CASE WHEN read_at IS NOT NULL THEN 1 ELSE 0 END) AS reads
       FROM notifications
       WHERE type = 'announcement' AND created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)`
    )
    ann = { recipients: row?.recipients ?? 0, reads: row?.reads ?? 0 }
  } catch (e: any) {
    console.error('push stats announcement error', e)
    warnings.push('announcement_stats_unavailable')
  }

  return NextResponse.json({
    ok: warnings.length === 0,
    warnings,
    devicesTotal,
    usersWithDevices,
    last7d,
    announcement: {
      recipients: ann.recipients,
      reads: ann.reads,
      readRate: ann.recipients > 0 ? ann.reads / ann.recipients : 0,
    },
  })
})
