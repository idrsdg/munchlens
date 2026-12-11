/**
 * Genel günlük sınır (ör. yapay zekâ tarif önerisi). Fotoğraf hakkıyla aynı gün tanımı: gün İstanbul gece
 * yarısında yenilenir (UTC değil). Sayaç dışarıdan verilen depoda (üretimde Redis) — testler tests/daily-limit.test.ts.
 */
import { istanbulDay, nextIstanbulMidnight, type QuotaStore } from "./photo-quota";

export function dailyLimitKey(userId: string, action: string, now: Date): string {
  return `rate:${userId}:${action}:${istanbulDay(now)}`;
}

/** Bir hak harcar; sınır aşıldıysa allowed=false (sayaç yine artar — eski davranış: aşan istek de sayılır). */
export async function consumeDailyLimit(
  store: QuotaStore, userId: string, action: string, limit: number, now = new Date(),
): Promise<{ allowed: boolean; remaining: number; resetAt: Date }> {
  const key = dailyLimitKey(userId, action, now);
  const resetAt = nextIstanbulMidnight(now);
  const current = await store.incr(key);
  if (current === 1) await store.expire(key, Math.max(60, Math.ceil((resetAt.getTime() - now.getTime()) / 1000)));
  return { allowed: current <= limit, remaining: Math.max(0, limit - current), resetAt };
}
