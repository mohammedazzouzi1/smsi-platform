import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { extractTokenFromHeader } from "@/lib/auth-helpers"
import { verifyJwtHS256 } from "@/lib/edge-jwt"
import { issueCsrfCookie, getCsrfTokenFromCookie } from "@/lib/security/csrf"

// Rate limiting store (in production, use Redis)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>()

// Optional: Upstash Redis REST rate limiting
const UPSTASH_REDIS_REST_URL = process.env.UPSTASH_REDIS_REST_URL
const UPSTASH_REDIS_REST_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN

async function rateLimit(ip: string, limit = 100, windowMs: number = 15 * 60 * 1000): Promise<boolean> {
  // Try Redis if configured
  if (UPSTASH_REDIS_REST_URL && UPSTASH_REDIS_REST_TOKEN) {
    try {
      const key = `rl:${ip}`
      const nowSeconds = Math.floor(Date.now() / 1000)
      const expireSeconds = Math.floor(windowMs / 1000)
      const url = `${UPSTASH_REDIS_REST_URL}/eval` // Use EVAL to atomically inc+ttl
      const script =
        "local c=redis.call('INCR',KEYS[1]); if c==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end; return c"
      const body = JSON.stringify({
        script,
        keys: [key],
        arguments: [String(expireSeconds)],
      })
      const resp = await fetch(url, {
        method: "POST",
        headers: { Authorization: `Bearer ${UPSTASH_REDIS_REST_TOKEN}`, "Content-Type": "application/json" },
        body,
      })
      const data = (await resp.json()) as { result?: number }
      const count = typeof data.result === "number" ? data.result : limit
      return count <= limit
    } catch {
      // Fallback to in-memory if Redis fails
    }
  }

  const now = Date.now()
  const key = `rate_limit:${ip}`
  const record = rateLimitStore.get(key)

  if (!record || now > record.resetTime) {
    rateLimitStore.set(key, { count: 1, resetTime: now + windowMs })
    return true
  }

  if (record.count >= limit) {
    return false
  }

  record.count++
  return true
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Get client IP
  const ip = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown"

  // Apply global rate limiting
  const isDev = process.env.NODE_ENV !== "production"
  if (!isDev && !(await rateLimit(ip))) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 })
  }

  // Stricter rate limits for sensitive auth API endpoints
  if (pathname.startsWith("/api/auth")) {
    const ok = await rateLimit(`${ip}:auth`, 30, 10 * 60 * 1000) // 30 req per 10 minutes per IP
    if (!ok) return NextResponse.json({ error: "Too many auth requests" }, { status: 429 })
  }

  // Stricter rate limits for admin analytics endpoints
  if (pathname.startsWith("/api/admin/analytics")) {
    const ok = await rateLimit(`${ip}:admin-analytics`, 60, 10 * 60 * 1000) // 60 req per 10 minutes per IP
    if (!ok) return NextResponse.json({ error: "Too many analytics requests" }, { status: 429 })
  }

  // Enforce auth for all admin API routes
  if (pathname.startsWith("/api/admin/")) {
    try {
      const cookieToken = request.cookies.get("auth-token")?.value || null
      const headerToken = extractTokenFromHeader(request.headers.get("authorization"))
      const token = cookieToken || headerToken
      const secret = process.env.JWT_SECRET || "your-super-secret-jwt-key-change-in-production"
      const payload = token ? await verifyJwtHS256(token, secret) : null
      if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
      if (payload.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 })
      // propagate user headers for edge routes if needed
      const res = NextResponse.next()
      res.headers.set("x-user-id", String(payload.userId))
      res.headers.set("x-user-role", payload.role)
      return res
    } catch {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
  }

  // Public, unauthenticated API paths (must bypass auth & redirects)
  const publicApiPaths = [
    "/api/certificates/verify",
    "/api/qr",
  ]

  // If request targets public API, set headers and return early
  if (publicApiPaths.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    const res = NextResponse.next()
    res.headers.set("X-Content-Type-Options", "nosniff")
    res.headers.set("X-Frame-Options", "DENY")
    res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin")
    res.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
    res.headers.set(
      "Content-Security-Policy",
      [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data:",
        "font-src 'self' data:",
        "connect-src 'self'",
        "frame-ancestors 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ].join("; "),
    )
    return res
  }

  // Security headers
  const response = NextResponse.next()
  response.headers.set("X-Content-Type-Options", "nosniff")
  response.headers.set("X-Frame-Options", "DENY")
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin")
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
  response.headers.set(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data:",
      "font-src 'self' data:",
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; "),
  )

  // Ensure CSRF token cookie is issued on GET requests (double-submit cookie pattern)
  if (request.method === "GET") {
    const existing = getCsrfTokenFromCookie(request)
    if (!existing) {
      issueCsrfCookie(response)
    }
  }

  // Protected routes
  const protectedPaths = ["/dashboard", "/quiz", "/certificates", "/admin"]
  const adminPaths = ["/admin"]

  if (protectedPaths.some((path) => pathname.startsWith(path))) {
    try {
      // Read JWT from secure cookie or Authorization header
      const cookieToken = request.cookies.get("auth-token")?.value || null
      const headerToken = extractTokenFromHeader(request.headers.get("authorization"))
      const token = cookieToken || headerToken

      const secret = process.env.JWT_SECRET || "your-super-secret-jwt-key-change-in-production"
      const payload = token ? await verifyJwtHS256(token, secret) : null

      if (!payload) {
        return NextResponse.redirect(new URL("/login", request.url))
      }

      // Admin-only routes
      if (adminPaths.some((path) => pathname.startsWith(path)) && payload.role !== "admin") {
        return NextResponse.redirect(new URL("/dashboard", request.url))
      }

      // Add user info to headers for API routes
      response.headers.set("x-user-id", String(payload.userId))
      response.headers.set("x-user-role", payload.role)
    } catch (error) {
      return NextResponse.redirect(new URL("/login", request.url))
    }
  }

  return response
}

export const config = {
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico|public).*)"],
}
