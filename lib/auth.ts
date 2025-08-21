// Authentication utilities with JWT and security features
import jwt from "jsonwebtoken"
import type { User } from "./models/User"

const JWT_SECRET = process.env.JWT_SECRET || "your-super-secret-jwt-key-change-in-production"
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d"

export interface JWTPayload {
  userId: number
  email: string
  role: "user" | "admin"
  iat?: number
  exp?: number
}

// Generate JWT token
export function generateToken(user: User): string {
  const payload: JWTPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
  }

  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
}

// Verify JWT token
export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload
  } catch (error) {
    console.error("JWT verification failed:", error)
    return null
  }
}

// Extract token from Authorization header
export function extractTokenFromHeader(authHeader: string | null): string | null {
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null
  }

  return authHeader.substring(7) // Remove 'Bearer ' prefix
}

// Password validation (security requirements)
export function validatePassword(password: string): { valid: boolean; errors: string[] } {
  const errors: string[] = []

  if (password.length < 8) {
    errors.push("Password must be at least 8 characters long")
  }

  if (!/[A-Z]/.test(password)) {
    errors.push("Password must contain at least one uppercase letter")
  }

  if (!/[a-z]/.test(password)) {
    errors.push("Password must contain at least one lowercase letter")
  }

  if (!/\d/.test(password)) {
    errors.push("Password must contain at least one number")
  }

  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push("Password must contain at least one special character")
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}

// Email validation
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// ----- 2FA login ticket helpers -----
interface LoginTicketPayload {
  type: "2fa"
  userId: number
  iat?: number
  exp?: number
}

export function generateLoginTicket(userId: number, ttlSeconds = 300): string {
  const payload: LoginTicketPayload = { type: "2fa", userId }
  return jwt.sign(payload, JWT_SECRET, { expiresIn: ttlSeconds })
}

export function verifyLoginTicket(token: string): { valid: boolean; userId?: number } {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as LoginTicketPayload
    if (decoded.type !== "2fa") return { valid: false }
    return { valid: true, userId: decoded.userId }
  } catch (e) {
    return { valid: false }
  }
}
