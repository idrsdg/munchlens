/**
 * Fotoğraf analizi günlük hakkı (sunucu tarafı). Ücretsiz kullanıcı Türkiye saatine (Europe/Istanbul) göre
 * günde FREE_PHOTO_LIMIT analiz yapabilir; gün İstanbul gece yarısında yenilenir. Sayaç dışarıdan verilen
 * bir depoda tutulur (üretimde Redis, testte bellek) — saf mantık burada, testler tests/photo-quota.test.ts.
 */
export const FREE_PHOTO_LIMIT = 2;
/** Mevcut ücretli üyeler (arka uç korunuyor; herkese açık bir üst paket fiyatı yok). */
export const PRO_PHOTO_LIMIT = 50;
export const QUOTA_TZ = "Europe/Istanbul";

/** Sayaç deposu: anahtarı artır (yoksa 1), süre ver, geri al. */
export interface QuotaStore {
  incr(key: string): Promise<number>;
  decr(key: string): Promise<number>;
  get(key: string): Promise<number>;
  expire(key: string, seconds: number): Promise<void>;
}

/** İstanbul'a göre takvim günü (YYYY-MM-DD). */
export function istanbulDay(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: QUOTA_TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** Bir sonraki İstanbul gece yarısı (UTC an). Türkiye 2016'dan beri sabit UTC+3, yaz saati yok. */
export function nextIstanbulMidnight(now: Date): Date {
  const [y, m, d] = istanbulDay(now).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + 1, 0, 0, 0) - 3 * 3600 * 1000);
}

export function photoLimit(isPro: boolean): number {
  return isPro ? PRO_PHOTO_LIMIT : FREE_PHOTO_LIMIT;
}

export function quotaKey(userId: string, now: Date): string {
  return `quota:photo:${userId}:${istanbulDay(now)}`;
}

export type QuotaState = { allowed: boolean; used: number; limit: number; remaining: number; resetAt: Date };

/** Hakkı harcamadan durum (sayfa açılınca "Bugün 1 hakkın kaldı" için). */
export async function peekPhotoQuota(store: QuotaStore, userId: string, isPro: boolean, now = new Date()): Promise<QuotaState> {
  const limit = photoLimit(isPro);
  const used = Math.max(0, await store.get(quotaKey(userId, now)));
  return { allowed: used < limit, used, limit, remaining: Math.max(0, limit - used), resetAt: nextIstanbulMidnight(now) };
}

/**
 * Bir hak harcar. Sınır aşıldıysa sayaç geri alınır ve allowed=false döner (eşzamanlı isteklerde de sınır
 * aşılamaz: artırma atomik, aşan istek kendi artırmasını geri alır).
 */
export async function consumePhotoQuota(store: QuotaStore, userId: string, isPro: boolean, now = new Date()): Promise<QuotaState> {
  const limit = photoLimit(isPro);
  const key = quotaKey(userId, now);
  const resetAt = nextIstanbulMidnight(now);
  const used = await store.incr(key);
  if (used === 1) await store.expire(key, Math.max(60, Math.ceil((resetAt.getTime() - now.getTime()) / 1000) + 3600));
  if (used > limit) {
    await store.decr(key);
    return { allowed: false, used: limit, limit, remaining: 0, resetAt };
  }
  return { allowed: true, used, limit, remaining: limit - used, resetAt };
}

/** Analiz başarısız olursa (yapay zekâ hatası) harcanan hak iade edilir. */
export async function refundPhotoQuota(store: QuotaStore, userId: string, now = new Date()): Promise<void> {
  const key = quotaKey(userId, now);
  const v = await store.decr(key);
  if (v < 0) await store.incr(key);
}
