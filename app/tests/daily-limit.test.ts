import { describe, expect, it } from "vitest";
import { consumeDailyLimit, dailyLimitKey } from "@/lib/daily-limit";
import type { QuotaStore } from "@/lib/photo-quota";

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

describe("recipe daily limit (Europe/Istanbul day)", () => {
  it("keys the counter by the Istanbul calendar day, not UTC", () => {
    // 22:30 UTC on the 10th = 01:30 on the 11th in Istanbul.
    expect(dailyLimitKey("u1", "recipe_suggest", new Date("2026-12-10T22:30:00Z"))).toBe("rate:u1:recipe_suggest:2026-12-11");
    expect(dailyLimitKey("u1", "recipe_suggest", new Date("2026-12-10T20:59:00Z"))).toBe("rate:u1:recipe_suggest:2026-12-10");
  });

  it("allows up to the limit, then refuses until Istanbul midnight", async () => {
    const store = memoryStore();
    const evening = new Date("2026-12-10T20:00:00Z"); // 23:00 Istanbul
    const r = [];
    for (let i = 0; i < 3; i++) r.push(await consumeDailyLimit(store, "u1", "recipe_suggest", 2, evening));
    expect(r.map((x) => x.allowed)).toEqual([true, true, false]);
    expect(r[0].resetAt.toISOString()).toBe("2026-12-10T21:00:00.000Z");
    // TTL ends at Istanbul midnight (1 h later), not at UTC/server midnight.
    expect(store.ttl.get(dailyLimitKey("u1", "recipe_suggest", evening))).toBe(3600);
    const afterMidnight = new Date("2026-12-10T21:01:00Z"); // 00:01 Istanbul, still the 10th in UTC
    expect((await consumeDailyLimit(store, "u1", "recipe_suggest", 2, afterMidnight)).allowed).toBe(true);
  });
});
