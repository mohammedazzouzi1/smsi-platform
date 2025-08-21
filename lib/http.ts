// Minimal HTTP helpers for consistent API responses
import { NextResponse } from "next/server"

export interface ApiErrorBody {
  error: string
  details?: unknown
  code?: string
}

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(data as any, { status: 200, ...(init || {}) })
}

export function badRequest(message = "Bad Request", details?: unknown) {
  return NextResponse.json({ error: message, details } as ApiErrorBody, { status: 400 })
}

export function unauthorized(message = "Unauthorized") {
  return NextResponse.json({ error: message } as ApiErrorBody, { status: 401 })
}

export function forbidden(message = "Forbidden") {
  return NextResponse.json({ error: message } as ApiErrorBody, { status: 403 })
}

export function notFound(message = "Not Found") {
  return NextResponse.json({ error: message } as ApiErrorBody, { status: 404 })
}

export function serverError(message = "Internal Server Error", details?: unknown) {
  return NextResponse.json({ error: message, details } as ApiErrorBody, { status: 500 })
}


