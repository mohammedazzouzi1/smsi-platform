import { executeQuery, executeQuerySingle } from '@/lib/database'
import nodemailer from 'nodemailer'

// Email transport (basic; assumes SMTP_* envs present)
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: false,
  auth: process.env.SMTP_USER && process.env.SMTP_PASS ? {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  } : undefined,
})

export type NotificationInput = {
  userId: number
  type: string
  title: string
  body: string
  payload?: any
}

export async function createNotification(input: NotificationInput) {
  const { userId, type, title, body, payload } = input
  await executeQuery(
    'INSERT INTO notifications (user_id, type, title, body, payload) VALUES (?,?,?,?,?)',
    [userId, type, title, body, JSON.stringify(payload ?? null)]
  )
}

export async function listUnreadNotifications(userId: number) {
  return executeQuery(
    'SELECT id, type, title, body, payload, created_at FROM notifications WHERE user_id = ? AND read_at IS NULL ORDER BY created_at DESC',
    [userId]
  )
}

export async function markNotificationsRead(userId: number, ids: number[]) {
  if (!ids.length) return
  const placeholders = ids.map(() => '?').join(',')
  await executeQuery(
    `UPDATE notifications SET read_at = NOW() WHERE user_id = ? AND id IN (${placeholders})`,
    [userId, ...ids]
  )
}

export async function sendEmail(to: string, subject: string, html: string) {
  try {
    if (!process.env.SMTP_HOST) return
    await transporter.sendMail({ from: process.env.SMTP_FROM || 'no-reply@smsi.local', to, subject, html })
  } catch (e) {
    console.error('Email send error', e)
  }
}

export async function sendPushToUser(userId: number, payload: any) {
  const devices = await executeQuery<{ endpoint: string; p256dh: string; auth: string }>(
    'SELECT endpoint, p256dh, auth FROM user_devices WHERE user_id = ?',
    [userId]
  )
  const { sendWebPush } = await import('@/lib/push')
  for (const d of devices) {
    await sendWebPush({ endpoint: d.endpoint, keys: { p256dh: d.p256dh, auth: d.auth } }, payload)
  }
}
