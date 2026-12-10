import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  FREE_PHOTO_LIMIT, consumePhotoQuota, istanbulDay, nextIstanbulMidnight, peekPhotoQuota, quotaKey, refundPhotoQuota,
  type QuotaStore,
} from "@/lib/photo-quota";

function memoryStore(): QuotaStore & { data: Map<string, number>; ttl: Map<string, number> } {
  const data = new Map<string, number>(), ttl = new Map<string, number>();
  return {
    data, ttl,
    async incr(k) { const v = (data.get(k) ?? 0) + 1; data.set(k, v); return v; },
    async decr(k) { const v = (data.get(k) ?? 0) - 1; data.set(k, v); return v; },
    async get(k) { return data.get(k) ?? 0; },
    async expire(k, s) { ttl.set(k, s); },
  };
}

describe("photo quota (Europe/Istanbul day)", () => {
  it("free plan allows exactly 2 analyses per day", async () => {
    expect(FREE_PHOTO_LIMIT).toBe(2);
    const store = memoryStore();
    const now = new Date("2026-12-11T09:00:00Z");
    const a = await consumePhotoQuota(store, "u1", false, now);
    const b = await consumePhotoQuota(store, "u1", false, now);
    const c = await consumePhotoQuota(store, "u1", false, now);
    expect([a.allowed, a.remaining]).toEqual([true, 1]);
    expect([b.allowed, b.remaining]).toEqual([true, 0]);
    expect([c.allowed, c.remaining]).toEqual([false, 0]);
    expect(store.data.get(quotaKey("u1", now))).toBe(2); // rejected attempt does not count
  });

  it("uses the Istanbul calendar day, not UTC", () => {
    // 22:30 UTC on the 10th is 01:30 on the 11th in Istanbul.
    expect(istanbulDay(new Date("2026-12-10T22:30:00Z"))).toBe("2026-12-11");
    expect(istanbulDay(new Date("2026-12-10T20:59:00Z"))).toBe("2026-12-10");
  });

  it("resets at Istanbul midnight", async () => {
    const store = memoryStore();
    const evening = new Date("2026-12-10T20:30:00Z"); // 23:30 Istanbul
    await consumePhotoQuota(store, "u1", false, evening);
    await consumePhotoQuota(store, "u1", false, evening);
    expect((await consumePhotoQuota(store, "u1", false, evening)).allowed).toBe(false);
    const afterMidnight = new Date("2026-12-10T21:05:00Z"); // 00:05 Istanbul, next day
    expect((await consumePhotoQuota(store, "u1", false, afterMidnight)).allowed).toBe(true);
    expect(nextIstanbulMidnight(evening).toISOString()).toBe("2026-12-10T21:00:00.000Z");
  });

  it("counts users separately and sets an expiry on first use", async () => {
    const store = memoryStore();
    const now = new Date("2026-12-11T09:00:00Z");
    await consumePhotoQuota(store, "u1", false, now);
    await consumePhotoQuota(store, "u1", false, now);
    expect((await consumePhotoQuota(store, "u2", false, now)).allowed).toBe(true);
    expect(store.ttl.get(quotaKey("u1", now))).toBeGreaterThan(0);
  });

  it("peek does not spend, refund gives the use back", async () => {
    const store = memoryStore();
    const now = new Date("2026-12-11T09:00:00Z");
    expect((await peekPhotoQuota(store, "u1", false, now)).remaining).toBe(2);
    await consumePhotoQuota(store, "u1", false, now);
    expect((await peekPhotoQuota(store, "u1", false, now)).remaining).toBe(1);
    await refundPhotoQuota(store, "u1", now);
    expect((await peekPhotoQuota(store, "u1", false, now)).remaining).toBe(2);
    await refundPhotoQuota(store, "u1", now); // never below zero
    expect(store.data.get(quotaKey("u1", now))).toBe(0);
  });
});

// ── The analyse endpoint itself (auth, DB, Redis and the AI call are mocked: no OpenAI request) ──
const h = vi.hoisted(() => ({ store: null as unknown as QuotaStore, generateObject: vi.fn(), isPro: false }));
vi.mock("@/auth", () => ({ auth: async () => ({ user: { id: "user-1" } }) }));
vi.mock("@/lib/db", () => ({ db: { select: () => ({ from: () => ({ where: async () => [{ isPro: h.isPro }] }) }) } }));
vi.mock("@/lib/db/schema", () => ({ users: { isPro: "is_pro", id: "id" } }));
vi.mock("@/lib/redis", () => ({ redisQuotaStore: () => h.store }));
vi.mock("@/lib/openai", () => ({ gpt4o: {}, PHOTO_ANALYSIS_SYSTEM_PROMPT: "" }));
vi.mock("ai", () => ({ generateObject: h.generateObject }));

describe("POST /api/ai/fotograf-analiz", () => {
  beforeEach(() => {
    h.store = memoryStore();
    h.isPro = false;
    h.generateObject.mockReset();
    h.generateObject.mockResolvedValue({ object: { foods: [], totalCalories: 0 } });
  });

  async function post() {
    const { POST } = await import("@/app/api/ai/fotograf-analiz/route");
    const fd = new FormData();
    fd.append("base64", "data:image/jpeg;base64,AAAA");
    const { NextRequest } = await import("next/server");
    return POST(new NextRequest("http://localhost/api/ai/fotograf-analiz", { method: "POST", body: fd }));
  }

  it("serves two analyses, then refuses the third without calling the AI", async () => {
    const r1 = await post(), r2 = await post(), r3 = await post();
    expect(r1.status).toBe(200);
    expect((await r1.json()).remaining).toBe(1);
    expect(r2.status).toBe(200);
    expect((await r2.json()).remaining).toBe(0);
    expect(r3.status).toBe(429);
    const body = await r3.json();
    expect(body.code).toBe("photo_limit");
    expect(body.upgradeRequired).toBe(true);
    expect(JSON.stringify(body)).not.toMatch(/\$|price|fiyat/i);
    expect(h.generateObject).toHaveBeenCalledTimes(2);
  });

  it("does not spend a use when the analysis fails", async () => {
    h.generateObject.mockRejectedValueOnce(new Error("model down"));
    expect((await post()).status).toBe(500);
    expect((await post()).status).toBe(200);
    expect((await post()).status).toBe(200);
    expect((await post()).status).toBe(429);
  });

  it("GET reports the remaining uses without spending one", async () => {
    const { GET } = await import("@/app/api/ai/fotograf-analiz/route");
    expect(await (await GET()).json()).toMatchObject({ remaining: 2, limit: 2 });
    await post();
    expect(await (await GET()).json()).toMatchObject({ remaining: 1, limit: 2 });
  });
});
