import { executeQuery, executeQuerySingle } from "@/lib/database"

export interface SubscriptionRow {
  id: number
  user_id: number
  plan_id: number
  status: "active" | "canceled" | "past_due" | "trialing"
  current_period_start: string | null
  current_period_end: string | null
  cancel_at_period_end: number | boolean
  trial_start?: string | null
  trial_end?: string | null
  trial_used?: number | boolean
  created_at: string
  updated_at: string
  // seats fields are optional for backward compat typing
  seats?: number
  seats_used?: number
}

export class SubscriptionModel {
  static async getByUserId(userId: number): Promise<(SubscriptionRow & { plan: any }) | null> {
    const row = await executeQuerySingle<any>(
      `SELECT 
         s.id, s.user_id, s.plan_id, s.status, s.current_period_start, s.current_period_end, s.cancel_at_period_end,
         s.trial_start, s.trial_end, s.trial_used,
         s.seats, s.seats_used,
         s.created_at, s.updated_at,
         p.id AS p_id, p.name AS p_name, p.slug AS p_slug, p.price_mad AS p_price_mad, p.billing_interval AS p_billing_interval, p.is_active AS p_is_active, p.features AS p_features
       FROM subscriptions s 
       JOIN plans p ON p.id = s.plan_id 
       WHERE s.user_id = ? 
       ORDER BY s.id DESC 
       LIMIT 1`,
      [userId],
    )
    if (!row) return null
    const plan = {
      id: row.p_id,
      name: row.p_name,
      slug: row.p_slug,
      price_mad: row.p_price_mad,
      billing_interval: row.p_billing_interval,
      is_active: row.p_is_active,
      features: row.p_features,
    }
    const sub: SubscriptionRow & { plan: any } = {
      id: row.id,
      user_id: row.user_id,
      plan_id: row.plan_id,
      status: row.status,
      current_period_start: row.current_period_start,
      current_period_end: row.current_period_end,
      cancel_at_period_end: row.cancel_at_period_end,
      trial_start: row.trial_start,
      trial_end: row.trial_end,
      trial_used: row.trial_used,
      seats: row.seats,
      seats_used: row.seats_used,
      created_at: row.created_at,
      updated_at: row.updated_at,
      plan,
    }
    return sub
  }

  static async setUserPlan(userId: number, planId: number, billingInterval: "month" | "year"): Promise<void> {
    // Compute period dates
    const now = new Date()
    const start = now
    const end = new Date(now)
    if (billingInterval === "year") {
      end.setFullYear(end.getFullYear() + 1)
    } else {
      end.setMonth(end.getMonth() + 1)
    }

    // Upsert subscription: if exists, update; else insert
    const existing = await executeQuerySingle<SubscriptionRow>(
      `SELECT * FROM subscriptions WHERE user_id = ? ORDER BY id DESC LIMIT 1`,
      [userId],
    )

    if (existing) {
      await executeQuery(
        `UPDATE subscriptions SET plan_id = ?, status = 'active', cancel_at_period_end = 0, trial_start = NULL, trial_end = NULL, current_period_start = ?, current_period_end = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
        [planId, start, end, (existing as any).id],
      )
    } else {
      await executeQuery(
        `INSERT INTO subscriptions (user_id, plan_id, status, current_period_start, current_period_end, cancel_at_period_end) VALUES (?, ?, 'active', ?, ?, 0)`,
        [userId, planId, start, end],
      )
    }
  }

  static async startTrial(userId: number, planId: number, days: number = 7): Promise<void> {
    // Check existing subscription
    const existing = await executeQuerySingle<SubscriptionRow>(
      `SELECT * FROM subscriptions WHERE user_id = ? ORDER BY id DESC LIMIT 1`,
      [userId],
    )

    // Compute trial window
    const now = new Date()
    const trialStart = now
    const trialEnd = new Date(now)
    trialEnd.setDate(trialEnd.getDate() + days)

    if (existing) {
      // If trial already used, forbid
      if (existing.trial_used) {
        throw new Error("trial_already_used")
      }
      await executeQuery(
        `UPDATE subscriptions 
         SET plan_id = ?, status = 'trialing', trial_start = ?, trial_end = ?, trial_used = 1, cancel_at_period_end = 0, updated_at = CURRENT_TIMESTAMP 
         WHERE id = ?`,
        [planId, trialStart, trialEnd, (existing as any).id],
      )
    } else {
      await executeQuery(
        `INSERT INTO subscriptions (user_id, plan_id, status, trial_start, trial_end, trial_used, cancel_at_period_end) 
         VALUES (?, ?, 'trialing', ?, ?, 1, 0)`,
        [userId, planId, trialStart, trialEnd],
      )
    }
  }

  // Seats helpers
  static async getLatestSubscriptionId(userId: number): Promise<number | null> {
    const row = await executeQuerySingle<{ id: number }>(
      `SELECT id FROM subscriptions WHERE user_id = ? ORDER BY id DESC LIMIT 1`,
      [userId],
    )
    return row?.id ?? null
  }

  static async setSeats(subscriptionId: number, seats: number): Promise<void> {
    await executeQuery(`UPDATE subscriptions SET seats = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [seats, subscriptionId])
  }

  static async hasCapacity(subscriptionId: number): Promise<boolean> {
    const row = await executeQuerySingle<{ seats: number; seats_used: number }>(
      `SELECT seats, seats_used FROM subscriptions WHERE id = ?`,
      [subscriptionId],
    )
    if (!row) return false
    return (row.seats_used ?? 0) < (row.seats ?? 1)
  }

  static async addMember(subscriptionId: number, userId: number): Promise<void> {
    await executeQuery(`INSERT IGNORE INTO subscription_members (subscription_id, user_id) VALUES (?, ?)`, [subscriptionId, userId])
    await executeQuery(`UPDATE subscriptions SET seats_used = seats_used + 1 WHERE id = ?`, [subscriptionId])
  }

  static async removeMember(subscriptionId: number, userId: number): Promise<void> {
    const res: any = await executeQuery(`DELETE FROM subscription_members WHERE subscription_id = ? AND user_id = ?`, [subscriptionId, userId])
    if (res && res.affectedRows > 0) {
      await executeQuery(`UPDATE subscriptions SET seats_used = GREATEST(seats_used - 1, 1) WHERE id = ?`, [subscriptionId])
    }
  }

  static async getMembershipAccess(userId: number): Promise<{ plan_slug: string; status: string; trial_end: string | null } | null> {
    const row = await executeQuerySingle<any>(
      `SELECT s.status, s.trial_end, p.slug as plan_slug
       FROM subscription_members sm
       JOIN subscriptions s ON s.id = sm.subscription_id
       JOIN plans p ON p.id = s.plan_id
       WHERE sm.user_id = ?
       ORDER BY s.id DESC
       LIMIT 1`,
      [userId],
    )
    return row ? { plan_slug: row.plan_slug, status: row.status, trial_end: row.trial_end } : null
  }
}
