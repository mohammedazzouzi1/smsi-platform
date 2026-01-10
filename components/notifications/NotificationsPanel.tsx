"use client"
import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function NotificationsPanel() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/notifications', { headers: { authorization: `Bearer ${localStorage.getItem('token') || ''}` } })
      const data = await res.json()
      setItems(data.items || [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const markRead = async (ids: number[]) => {
    await fetch('/api/notifications/mark-read', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', authorization: `Bearer ${localStorage.getItem('token') || ''}` },
      body: JSON.stringify({ ids }),
    })
    await load()
  }

  return (
    <Card className="bg-white/70 dark:bg-card border border-white/30 dark:border-white/10">
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-sm text-muted-foreground">Loading…</div>
        ) : items.length === 0 ? (
          <div className="text-sm text-muted-foreground">No notifications</div>
        ) : (
          <div className="space-y-3">
            {items.map((n) => (
              <div key={n.id} className="flex items-start justify-between gap-4">
                <div>
                  <div className="font-medium">{n.title}</div>
                  <div className="text-sm text-muted-foreground">{n.body}</div>
                </div>
                <Button variant="outline" size="sm" onClick={() => markRead([n.id])}>Mark read</Button>
              </div>
            ))}
            <div>
              <Button variant="secondary" size="sm" onClick={() => markRead(items.map(i => i.id))}>Mark all as read</Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
