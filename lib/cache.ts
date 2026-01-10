// Simple cache wrapper with Redis (if available) and in-memory fallback
import type { RedisClientType } from 'redis'
let redisClient: RedisClientType | null = null

// Lazy init to avoid import cost if Redis not used
export async function getRedis() {
  if (redisClient) return redisClient
  const url = process.env.REDIS_URL
  if (!url) return null
  try {
    const { createClient } = await import('redis')
    redisClient = createClient({ url })
    redisClient.on('error', (e: unknown) => console.error('Redis error', e))
    if (!redisClient.isOpen) await redisClient.connect()
    return redisClient
  } catch (e: unknown) {
    console.warn('Redis not available, fallback to memory:', e)
    return null
  }
}

// In-memory fallback
const memory = new Map<string, { value: any; exp: number }>()

export async function cacheGet<T = any>(key: string): Promise<T | null> {
  const r = await getRedis()
  if (r) {
    const raw = await r.get(key)
    return raw ? (JSON.parse(raw) as T) : null
  }
  const item = memory.get(key)
  if (!item) return null
  if (Date.now() > item.exp) {
    memory.delete(key)
    return null
  }
  return item.value as T
}

export async function cacheSet<T = any>(key: string, value: T, ttlSeconds = 900): Promise<void> {
  const r = await getRedis()
  if (r) {
    await r.set(key, JSON.stringify(value), { EX: ttlSeconds })
    return
  }
  memory.set(key, { value, exp: Date.now() + ttlSeconds * 1000 })
}
