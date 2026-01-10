// Web Push helper using VAPID
import webpush from 'web-push'

const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY || ''
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY || ''
const VAPID_SUBJECT = process.env.VAPID_SUBJECT || 'mailto:admin@example.com'

if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY)
}

export async function sendWebPush(subscription: { endpoint: string; keys: { p256dh: string; auth: string } }, payload: any) {
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
    console.warn('VAPID keys missing, skip web push')
    return
  }
  try {
    await webpush.sendNotification(subscription as any, JSON.stringify(payload))
  } catch (e) {
    console.error('Web push send error', e)
  }
}

export function getPublicVapidKey() {
  return VAPID_PUBLIC_KEY
}
