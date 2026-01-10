"use client"

import type { ReactNode } from "react"
import HeartbeatClient from "@/components/HeartbeatClient"
import PushClient from "@/components/PushClient"
import { ThemeProvider } from "@/components/theme-provider"
import { I18nProvider } from "@/lib/i18n"

// Protected layout wrapper for all authenticated areas.
// Provides theme and i18n contexts and background clients.
export default function ProtectedLayout({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <I18nProvider>
        {/* Global session heartbeat (updates /api/sessions/heartbeat every 60s) */}
        <HeartbeatClient />
        {/* Web Push registration client */}
        <PushClient />
        {children}
      </I18nProvider>
    </ThemeProvider>
  )
}
