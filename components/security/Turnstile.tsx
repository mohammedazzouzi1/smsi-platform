"use client"

import { useEffect, useRef } from "react"

// Lightweight Cloudflare Turnstile wrapper (no external deps)
// Renders nothing when NEXT_PUBLIC_TURNSTILE_SITE_KEY is not set.
// Usage:
// <TurnstileCaptcha onToken={(t) => setCaptchaToken(t)} action="login" />
// Send the token via header: { 'x-captcha-token': token }

declare global {
  interface Window {
    turnstile?: {
      render: (
        el: HTMLElement,
        opts: {
          sitekey: string
          callback: (token: string) => void
          "error-callback"?: () => void
          "expired-callback"?: () => void
          theme?: "auto" | "light" | "dark"
          action?: string
          size?: "normal" | "invisible" | "compact"
        }
      ) => void
      reset?: (widgetId?: string) => void
    }
    __turnstileScriptLoading?: boolean
    __turnstileScriptLoadedCallbacks?: Array<() => void>
  }
}

export function TurnstileCaptcha({
  onToken,
  action,
  theme = "auto",
  size = "normal",
}: {
  onToken: (token: string) => void
  action?: string
  theme?: "auto" | "light" | "dark"
  size?: "normal" | "invisible" | "compact"
}) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!siteKey) return

    const ensureScript = () => {
      if (window.turnstile) return Promise.resolve()
      if (window.__turnstileScriptLoading) {
        return new Promise<void>((resolve) => {
          window.__turnstileScriptLoadedCallbacks = window.__turnstileScriptLoadedCallbacks || []
          window.__turnstileScriptLoadedCallbacks.push(resolve)
        })
      }
      window.__turnstileScriptLoading = true
      return new Promise<void>((resolve) => {
        const s = document.createElement("script")
        s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js"
        s.async = true
        s.defer = true
        s.onload = () => {
          window.__turnstileScriptLoading = false
          window.__turnstileScriptLoadedCallbacks?.forEach((cb) => cb())
          window.__turnstileScriptLoadedCallbacks = []
          resolve()
        }
        document.head.appendChild(s)
      })
    }

    const render = async () => {
      await ensureScript()
      if (!containerRef.current || !window.turnstile) return
      try {
        window.turnstile.render(containerRef.current, {
          sitekey: siteKey,
          callback: (token: string) => onToken(token),
          "expired-callback": () => onToken(""),
          "error-callback": () => onToken(""),
          theme,
          action,
          size,
        })
      } catch (_) {
        // noop
      }
    }

    render()
  }, [siteKey, onToken, action, theme, size])

  if (!siteKey) return null
  return <div ref={containerRef} className="mt-2" />
}
