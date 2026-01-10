import { NextResponse } from 'next/server'
import { executeQuery } from '@/lib/database'
import { createNotification, sendEmail, sendPushToUser } from '@/lib/notifications'

// Simple cron endpoint to generate reminders
// Call via external scheduler. Protect upstream (allowlist IP or cron secret header) in production.
export async function GET() {
  // Streak reminder example: users inactive for 2 days
  const users = await executeQuery<{ id: number; email: string }>(
    `SELECT id, email FROM users WHERE DATEDIFF(NOW(), last_active_date) >= 2 LIMIT 100`
  )
  for (const u of users) {
    const title = 'Keep your streak alive'
    const body = "You've been inactive for a while. Continue your training!"
    await createNotification({ userId: u.id, type: 'streak', title, body })
    await sendEmail(u.email, title, `<p>${body}</p>`)
    await sendPushToUser(u.id, { title, body })
  }
  return NextResponse.json({ ok: true, processed: users.length })
}
