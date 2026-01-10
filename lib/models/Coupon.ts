import { executeQuery, executeQuerySingle } from "@/lib/database"

export interface CouponRow {
  id: number
  code: string
  percent_off: number | null
  amount_off_mad: number | string | null
  applies_to_slug: string | null
  max_redemptions: number | null
  redeem_by: string | null
  active: number | boolean
  created_at: string
  updated_at: string
}

export class CouponModel {
  static async findByCode(code: string): Promise<CouponRow | null> {
    return executeQuerySingle<CouponRow>(`SELECT * FROM coupons WHERE code = ?`, [code])
  }

  static async countRedemptions(couponId: number): Promise<number> {
    const row = await executeQuerySingle<{ c: number }>(`SELECT COUNT(*) as c FROM coupon_redemptions WHERE coupon_id = ?`, [couponId])
    return row?.c ?? 0
  }

  static isExpired(coupon: CouponRow): boolean {
    return !!(coupon.redeem_by && new Date(coupon.redeem_by) < new Date())
  }

  static isActive(coupon: CouponRow): boolean {
    return !!coupon.active
  }

  static appliesToPlan(coupon: CouponRow, planSlug: string): boolean {
    return !coupon.applies_to_slug || coupon.applies_to_slug === planSlug
  }

  static async validate(coupon: CouponRow, planSlug: string): Promise<{ ok: boolean; reason?: string }> {
    if (!this.isActive(coupon)) return { ok: false, reason: "inactive" }
    if (this.isExpired(coupon)) return { ok: false, reason: "expired" }
    if (!this.appliesToPlan(coupon, planSlug)) return { ok: false, reason: "not_applicable" }
    if (coupon.max_redemptions != null) {
      const used = await this.countRedemptions(coupon.id)
      if (used >= coupon.max_redemptions) return { ok: false, reason: "max_redeemed" }
    }
    return { ok: true }
  }

  static computePriceMAD(originalPrice: number | string, coupon: CouponRow): { effective: number; discount: number } {
    const price = Number(originalPrice)
    if (!Number.isFinite(price) || price <= 0) return { effective: Math.max(0, price), discount: 0 }
    let discount = 0
    if (coupon.percent_off != null) discount = (price * coupon.percent_off) / 100
    if (coupon.amount_off_mad != null) discount = Math.max(discount, Number(coupon.amount_off_mad) || 0)
    const effective = Math.max(0, price - discount)
    return { effective, discount }
  }

  static async registerRedemption(couponId: number, userId: number, subscriptionId: number | null): Promise<void> {
    await executeQuery(
      `INSERT INTO coupon_redemptions (coupon_id, user_id, subscription_id) VALUES (?, ?, ?)`,
      [couponId, userId, subscriptionId],
    )
  }

  // Admin helpers
  static async create(data: {
    code: string
    percent_off?: number | null
    amount_off_mad?: number | null
    applies_to_slug?: string | null
    max_redemptions?: number | null
    redeem_by?: string | null
    active?: boolean
  }): Promise<CouponRow> {
    const {
      code,
      percent_off = null,
      amount_off_mad = null,
      applies_to_slug = null,
      max_redemptions = null,
      redeem_by = null,
      active = true,
    } = data
    await executeQuery(
      `INSERT INTO coupons (code, percent_off, amount_off_mad, applies_to_slug, max_redemptions, redeem_by, active) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [code, percent_off, amount_off_mad, applies_to_slug, max_redemptions, redeem_by, active ? 1 : 0],
    )
    const row = await executeQuerySingle<CouponRow>(`SELECT * FROM coupons WHERE code = ?`, [code])
    if (!row) throw new Error("coupon_create_failed")
    return row
  }

  static async list(limit = 100, offset = 0): Promise<CouponRow[]> {
    return executeQuery<CouponRow>(`SELECT * FROM coupons ORDER BY created_at DESC LIMIT ? OFFSET ?`, [limit, offset])
  }
}
