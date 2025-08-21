import crypto from "crypto"
import { executeQuery, executeQuerySingle } from "../database"
import { UserModel } from "./User"

export class PasswordResetModel {
  static generateToken(): { token: string; hash: string } {
    const token = crypto.randomBytes(32).toString("hex")
    const hash = crypto.createHash("sha256").update(token).digest("hex")
    return { token, hash }
  }

  static generateCode(): { code: string; hash: string } {
    const code = (Math.floor(100000 + Math.random() * 900000)).toString()
    const hash = crypto.createHash("sha256").update(code).digest("hex")
    return { code, hash }
  }

  static async create(userId: number, ttlMinutes = 30): Promise<{ token: string; expiresAt: Date }> {
    const { token, hash } = this.generateToken()
    const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000)
    const query = `INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES (?, ?, ?)`
    await executeQuery(query, [userId, hash, expiresAt])
    return { token, expiresAt }
  }

  static async consume(token: string): Promise<{ userId: number } | null> {
    const hash = crypto.createHash("sha256").update(token).digest("hex")
    const rec = await executeQuerySingle<any>(
      `SELECT * FROM password_resets WHERE token_hash = ? AND used = FALSE AND expires_at > CURRENT_TIMESTAMP`,
      [hash],
    )
    if (!rec) return null
    await executeQuery(`UPDATE password_resets SET used = TRUE WHERE id = ?`, [rec.id])
    return { userId: rec.user_id }
  }

  static async createCode(userId: number, ttlMinutes = 30): Promise<{ code: string; expiresAt: Date }> {
    const { code, hash } = this.generateCode()
    const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000)
    const query = `INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES (?, ?, ?)`
    await executeQuery(query, [userId, hash, expiresAt])
    return { code, expiresAt }
  }

  static async consumeCode(code: string): Promise<{ userId: number } | null> {
    const hash = crypto.createHash("sha256").update(code).digest("hex")
    const rec = await executeQuerySingle<any>(
      `SELECT * FROM password_resets WHERE token_hash = ? AND used = FALSE AND expires_at > CURRENT_TIMESTAMP`,
      [hash],
    )
    if (!rec) return null
    await executeQuery(`UPDATE password_resets SET used = TRUE WHERE id = ?`, [rec.id])
    return { userId: rec.user_id }
  }

  static async invalidateUserTokens(userId: number): Promise<void> {
    await executeQuery(`UPDATE password_resets SET used = TRUE WHERE user_id = ?`, [userId])
  }
}
