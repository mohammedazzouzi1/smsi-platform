import { executeQuery, executeQuerySingle } from "@/lib/database"

export interface InvitationRow {
  id: number
  subscription_id: number
  email: string
  token: string
  status: "pending" | "accepted" | "expired"
  expires_at: string | null
  created_at: string
}

export class InvitationModel {
  static async create(subscriptionId: number, email: string, expiresDays = 7): Promise<InvitationRow> {
    const token = cryptoRandom(32)
    // Insert
    await executeQuery(
      `INSERT INTO invitations (subscription_id, email, token, status, expires_at) VALUES (?, ?, ?, 'pending', DATE_ADD(NOW(), INTERVAL ? DAY))`,
      [subscriptionId, email, token, expiresDays],
    )
    const row = await executeQuerySingle<InvitationRow>(`SELECT * FROM invitations WHERE token = ?`, [token])
    if (!row) throw new Error("invitation_create_failed")
    return row
  }

  static async findByToken(token: string): Promise<InvitationRow | null> {
    return executeQuerySingle<InvitationRow>(`SELECT * FROM invitations WHERE token = ?`, [token])
  }

  static async listBySubscription(subscriptionId: number): Promise<InvitationRow[]> {
    return executeQuery<InvitationRow>(`SELECT * FROM invitations WHERE subscription_id = ? ORDER BY created_at DESC`, [subscriptionId])
  }

  static async markAccepted(id: number): Promise<void> {
    await executeQuery(`UPDATE invitations SET status = 'accepted' WHERE id = ?`, [id])
  }

  static isExpired(inv: InvitationRow): boolean {
    return !!(inv.expires_at && new Date(inv.expires_at) < new Date())
  }
}

function cryptoRandom(bytes: number): string {
  // Node 18+ WebCrypto or fallback
  if (typeof crypto !== "undefined" && (crypto as any).getRandomValues) {
    const arr = new Uint8Array(bytes)
    ;(crypto as any).getRandomValues(arr)
    return Buffer.from(arr).toString("hex")
  }
  const nodeCrypto = require("crypto") as typeof import("crypto")
  return nodeCrypto.randomBytes(bytes).toString("hex")
}
