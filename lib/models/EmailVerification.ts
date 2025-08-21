import crypto from "crypto"
import { executeQuery, executeQuerySingle } from "../database"

export interface EmailVerificationRecord {
  id: number
  email: string
  token_hash: string
  expires_at: Date
  used: boolean
  created_at: Date
}

export class EmailVerificationModel {
  static TOKEN_TTL_MINUTES = 30

  static generateToken(): string {
    return crypto.randomBytes(32).toString("hex")
  }

  static generateCode(): string {
    // 6-digit numeric code
    return (Math.floor(100000 + Math.random() * 900000)).toString()
  }

  static hashToken(token: string): string {
    return crypto.createHash("sha256").update(token).digest("hex")
  }

  static async create(email: string): Promise<{ token: string; expiresAt: Date }> {
    const token = this.generateToken()
    const tokenHash = this.hashToken(token)
    const expiresAt = new Date(Date.now() + this.TOKEN_TTL_MINUTES * 60 * 1000)

    // Invalidate previous tokens for this email
    await executeQuery("UPDATE email_verifications SET used = TRUE WHERE email = ? AND used = FALSE", [email])

    await executeQuery(
      `INSERT INTO email_verifications (email, token_hash, expires_at, used)
       VALUES (?, ?, ?, FALSE)`,
      [email, tokenHash, expiresAt],
    )

    return { token, expiresAt }
  }

  static async consume(email: string, token: string): Promise<boolean> {
    const tokenHash = this.hashToken(token)
    const rec = await executeQuerySingle<EmailVerificationRecord>(
      `SELECT * FROM email_verifications
       WHERE email = ? AND token_hash = ? AND used = FALSE AND expires_at > CURRENT_TIMESTAMP`,
      [email, tokenHash],
    )
    if (!rec) return false

    await executeQuery(`UPDATE email_verifications SET used = TRUE WHERE id = ?`, [rec.id])
    return true
  }

  static async createCode(email: string): Promise<{ code: string; expiresAt: Date }> {
    const code = this.generateCode()
    const tokenHash = this.hashToken(code)
    const expiresAt = new Date(Date.now() + this.TOKEN_TTL_MINUTES * 60 * 1000)

    // Invalidate previous codes for this email
    await executeQuery("UPDATE email_verifications SET used = TRUE WHERE email = ? AND used = FALSE", [email])

    await executeQuery(
      `INSERT INTO email_verifications (email, token_hash, expires_at, used)
       VALUES (?, ?, ?, FALSE)`,
      [email, tokenHash, expiresAt],
    )

    return { code, expiresAt }
  }

  static async consumeCode(email: string, code: string): Promise<boolean> {
    const tokenHash = this.hashToken(code)
    const rec = await executeQuerySingle<EmailVerificationRecord>(
      `SELECT * FROM email_verifications
       WHERE email = ? AND token_hash = ? AND used = FALSE AND expires_at > CURRENT_TIMESTAMP`,
      [email, tokenHash],
    )
    if (!rec) return false
    await executeQuery(`UPDATE email_verifications SET used = TRUE WHERE id = ?`, [rec.id])
    return true
  }
}
