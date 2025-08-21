// CSRF protection utilities using double-submit cookie pattern
import { NextRequest, NextResponse } from "next/server"

const CSRF_COOKIE = "csrf-token"
const CSRF_HEADER = "x-csrf-token"

export function issueCsrfCookie(res: NextResponse) {
  // Generate a random token
  const token = crypto.randomUUID().replace(/-/g, "")
  res.cookies.set(CSRF_COOKIE, token, {
    httpOnly: false, // must be readable by client to echo back
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60, // 1 hour
  })
  // Also mirror in a response header for convenience if client wants
  res.headers.set("x-issued-csrf-token", token)
}

export function getCsrfTokenFromCookie(req: NextRequest | Request): string | undefined {
  if (req instanceof NextRequest) {
    return req.cookies.get(CSRF_COOKIE)?.value
  }
  const headerCookie = (req.headers.get("cookie") || "").split(/;\s*/)
  for (const c of headerCookie) {
    const [k, v] = c.split("=")
    if (k === CSRF_COOKIE) return decodeURIComponent(v || "")
  }
  return undefined
}

export function verifyCsrf(req: NextRequest | Request): boolean {
  const header = req.headers.get(CSRF_HEADER) || req.headers.get(CSRF_HEADER.toUpperCase())
  const cookie = getCsrfTokenFromCookie(req)
  if (!header || !cookie) return false
  return header === cookie
}

export function assertCsrf(req: NextRequest | Request): { ok: true } | { ok: false; message: string } {
  // Allow skipping in dev if explicitly set
  if (process.env.CSRF_DISABLE_DEV === "1" && process.env.NODE_ENV !== "production") return { ok: true }
  const ok = verifyCsrf(req)
  return ok ? { ok: true } : { ok: false, message: "Invalid CSRF token" }
}
