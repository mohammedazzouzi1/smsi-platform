import type { ReactNode } from "react"
import HeartbeatClient from "@/components/HeartbeatClient"

// Protected layout wrapper for all authenticated areas.
// Place any shared providers/wrappers for signed-in users here.
export default function ProtectedLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {/* Global session heartbeat (updates /api/sessions/heartbeat every 60s) */}
      <HeartbeatClient />
      {children}
    </>
  )
}
