"use client"
import { useEffect, useState } from 'react'

export default function PushClient() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    ;(async () => {
      if (!('serviceWorker' in navigator) || !('PushManager' in window)) return
      try {
        const reg = await navigator.serviceWorker.register('/sw.js')
        const sub = await reg.pushManager.getSubscription()
        if (!sub) {
          const res = await fetch('/api/push/public-key')
          const { key } = await res.json()
          const vapidKey = urlBase64ToUint8Array(key)
          const permission = await Notification.requestPermission()
          if (permission !== 'granted') return
          const newSub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: vapidKey })
          await fetch('/api/notifications/register-device', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', authorization: `Bearer ${localStorage.getItem('token') || ''}` },
            body: JSON.stringify({ endpoint: newSub.endpoint, keys: newSub.toJSON().keys }),
          })
        }
        setReady(true)
      } catch (e) {
        console.error('Push setup error', e)
      }
    })()
  }, [])

  return null
}

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = atob(base64)
  const outputArray = new Uint8Array(rawData.length)
  for (let i = 0; i < rawData.length; ++i) outputArray[i] = rawData.charCodeAt(i)
  return outputArray
}
