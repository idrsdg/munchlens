import { describe, it, expect } from "vitest";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

// Sade tema: açık zemin, beyaz 16 px kartlar, tek vurgu persimmon, makro paleti; yerel yazı tipleri; yerel gerçek fotoğraflar.
const root = join(__dirname, "..");
const read = (...p: string[]) => readFileSync(join(root, ...p), "utf8");

describe("calm theme", () => {
  const css = read("app", "globals.css");

  it("tokens: light base, white cards, ink text, single persimmon accent, muted macro palette", () => {
    expect(css).toMatch(/--background: #F7F6F3;/);
    expect(css).toMatch(/--card: #FFFFFF;/);
    expect(css).toMatch(/--foreground: #15181D;/);
    expect(css).toMatch(/--persimmon: #E0512B;/);
    expect(css).toMatch(/--macro-p: #15181D;[\s\S]*--macro-c: #8C939B;[\s\S]*--macro-f: #E0512B;/);
    expect(css).toMatch(/--radius: 1rem;/);
    expect(css).not.toMatch(/ml-awning|--stall/); // eski pazar tezgâhı denemesi yok
  });

  it("type: sans everywhere, restrained serif only for the hero headline; fonts self-hosted", () => {
    expect(css).toMatch(/--ml-font-display: var\(--font-manrope-l\)/);
    expect(read("app", "landing-page.tsx").match(/ml-serif/g)).toHaveLength(1);
    const fonts = read("app", "fonts.ts");
    expect(fonts).toContain('from "next/font/local"');
    expect(fonts).toContain("manrope-latin-ext");
  });

  it("hero motion is subtle and static under reduced motion", () => {
    expect(css).toMatch(/prefers-reduced-motion: reduce\)\s*\{\s*\.ml-photo-hero/);
    expect(css).toMatch(/\.ml-photo-hero \.ml-hero-sum, \.ml-photo-hero \.ml-row \{ opacity: 1 !important; \}/);
    expect(read("components", "landing", "photo-hero.tsx")).toContain("prefersReducedMotion()");
  });

  it("real photos are self-hosted, optimised (<= 200 KB) and sourced", () => {
    const sources = read("public", "photos", "KAYNAKLAR.md");
    const used = [read("components", "landing", "photo-hero.tsx"), read("app", "landing-page.tsx")].join("\n");
    const photos = [...new Set(used.match(/\/photos\/[a-z-]+\.webp/g) ?? [])];
    expect(photos).toHaveLength(4); // açılış + 3 özellik
    for (const p of photos) {
      const file = join(root, "public", p);
      expect(existsSync(file), p).toBe(true);
      expect(statSync(file).size, p).toBeLessThanOrEqual(200 * 1024);
      expect(sources, p).toContain(p.split("/").pop()!);
    }
    expect(used).not.toMatch(/images\.unsplash\.com/);
  });
});
