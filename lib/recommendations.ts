import { cacheGet, cacheSet } from '@/lib/cache'
import { executeQuery } from '@/lib/database'

// Simple rule-based recommendations
// - Suggest not completed modules
// - Prefer difficulty near user's average recent difficulty

export async function getRecommendations(userId: number, limit = 5) {
  const cacheKey = `reco:user:${userId}:v2`
  const cached = await cacheGet<any[]>(cacheKey)
  if (cached) return cached

  // recent results from base schema `results`
  const results = await executeQuery<any>(
    `SELECT r.module_id, r.score, m.difficulty_level
     FROM results r
     JOIN modules m ON m.id = r.module_id
     WHERE r.user_id = ?
     ORDER BY r.completed_at DESC
     LIMIT 50`,
    [userId]
  )

  let avg = 1 // beginner=1, intermediate=2, advanced=3
  if (results.length) {
    const map: Record<string, number> = { beginner: 1, intermediate: 2, advanced: 3 }
    avg = Math.round(results.reduce((a: number, r: any) => a + (map[r.difficulty_level] || 1), 0) / results.length)
  }

  const completed = new Set(results.map((r: any) => r.module_id))
  const targetDiff = avg

  const notInClause = [...completed].length ? [...completed].map(() => '?').join(',') : 'NULL'
  const params: any[] = [...completed, targetDiff, targetDiff, targetDiff, limit]

  const candidates = await executeQuery<any>(
    `SELECT id, title, description, duration_minutes, difficulty_level
     FROM modules
     WHERE id NOT IN (${notInClause})
     ORDER BY 
       (CASE difficulty_level 
          WHEN 'beginner' THEN ABS(1-?)
          WHEN 'intermediate' THEN ABS(2-?)
          WHEN 'advanced' THEN ABS(3-?)
        END),
       id DESC
     LIMIT ?`,
    params
  )

  await cacheSet(cacheKey, candidates, 900)
  return candidates
}
