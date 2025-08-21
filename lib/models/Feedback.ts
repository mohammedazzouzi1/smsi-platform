// Feedback model for quick module feedback
import { executeQuery } from "../database"

export interface ModuleFeedback {
  id: number
  user_id: number
  module_id: number
  rating: number // 1..5
  comment?: string | null
  created_at: Date
}

export class FeedbackModel {
  static async createOrUpdate(userId: number, moduleId: number, rating: number, comment?: string): Promise<void> {
    const query = `
      INSERT INTO module_feedback (user_id, module_id, rating, comment)
      VALUES (?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE rating = VALUES(rating), comment = VALUES(comment)
    `
    await executeQuery(query, [userId, moduleId, rating, comment || null])
  }
}
