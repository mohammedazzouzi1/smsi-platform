import { executeQuery, executeQuerySingle } from "@/lib/database"

export interface Plan {
  id: number
  name: string
  slug: string
  price_mad: number
  billing_interval: "month" | "year"
  is_active: number | boolean
  features: any
  created_at: string
  updated_at: string
}

export class PlanModel {
  static async findActive(): Promise<Plan[]> {
    return executeQuery<Plan>("SELECT * FROM plans WHERE is_active = 1 ORDER BY price_mad ASC")
  }

  static async findBySlug(slug: string): Promise<Plan | null> {
    return executeQuerySingle<Plan>("SELECT * FROM plans WHERE slug = ? AND is_active = 1", [slug])
  }

  static async findById(id: number): Promise<Plan | null> {
    return executeQuerySingle<Plan>("SELECT * FROM plans WHERE id = ?", [id])
  }
}
