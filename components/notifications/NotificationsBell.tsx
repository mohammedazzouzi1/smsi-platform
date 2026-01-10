"use client"
import { useEffect, useState } from 'react'
import { Bell } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import NotificationsPanel from '@/components/notifications/NotificationsPanel'

export default function NotificationsBell() {
  const [count, setCount] = useState(0)

  useEffect(() => {
    let timer: any
    const fetchUnread = async () => {
      try {
        const res = await fetch('/api/notifications', { headers: { authorization: `Bearer ${localStorage.getItem('token') || ''}` } })
        if (!res.ok) return
        const data = await res.json()
        setCount(data.items?.length || 0)
      } catch {}
    }
    fetchUnread()
    timer = setInterval(fetchUnread, 30000)
    return () => clearInterval(timer)
  }, [])

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {count > 0 && (
            <span className="absolute -top-1 -right-1 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-600 text-xs text-white px-1">
              {count}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="p-0 w-[420px] max-w-full">
        <SheetHeader className="border-b">
          <SheetTitle>Notifications</SheetTitle>
        </SheetHeader>
        <div className="p-4">
          <NotificationsPanel />
        </div>
      </SheetContent>
    </Sheet>
  )
}
