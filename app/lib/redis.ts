import Redis from "ioredis";
import { consumeDailyLimit } from "./daily-limit";

let redis: Redis | null = null;

function getRedis(): Redis {
  if (!redis) {
    redis = new Redis(process.env.REDIS_URL ?? "redis://localhost:6379", {
      maxRetriesPerRequest: 3,
      lazyConnect: true,
    });
    redis.on("error", (err) => {
      console.error("Redis error:", err);
    });
  }
  return redis;
}

export { getRedis };

/** Fotoğraf hakkı sayacı için Redis deposu (lib/photo-quota.ts). */
export function redisQuotaStore(): import("./photo-quota").QuotaStore {
  const c = getRedis();
  return {
    incr: (k) => c.incr(k),
    decr: (k) => c.decr(k),
    get: async (k) => Number((await c.get(k)) ?? 0),
    expire: async (k, s) => { await c.expire(k, s); },
  };
}

// Rate limit: kullanıcı başına günlük limit (gün İstanbul'a göre; lib/daily-limit.ts)
export async function checkRateLimit(
  userId: string,
  action: string,
  limit: number
): Promise<{ allowed: boolean; remaining: number; resetAt: Date }> {
  return consumeDailyLimit(redisQuotaStore(), userId, action, limit);
}

// Cache: genel amaçlı
export async function getCache<T>(key: string): Promise<T | null> {
  const client = getRedis();
  const val = await client.get(key);
  if (!val) return null;
  return JSON.parse(val) as T;
}

export async function setCache(
  key: string,
  value: unknown,
  ttlSeconds = 3600
): Promise<void> {
  const client = getRedis();
  await client.setex(key, ttlSeconds, JSON.stringify(value));
}
