import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { translations } from "@/lib/i18n";

// Ana sayfada doğrulanmamış kullanıcı sayısı, istatistik ya da kullanıcı yorumu yok.
const src = readFileSync(join(__dirname, "..", "app", "landing-page.tsx"), "utf8");
const locales = Object.entries(translations);

describe("landing page claims", () => {
  it("has no made-up stats or testimonials", () => {
    expect(src).not.toMatch(/2\.000\+|2000000|50000000|500000/);
    expect(src).not.toMatch(/testimonial|socialProof|★/);
  });

  it("stays minimal: 3 features, 3 steps, no extra sections", () => {
    expect(src.match(/L\.feature\dTitle/g)).toHaveLength(3);
    expect(src.match(/L\.step\dTitle/g)).toHaveLength(3);
    expect(src).not.toMatch(/STRIP_PHOTOS|gami|streak|aiShowcase/);
  });

  it("keeps every locale's landing texts complete and free of prices or numeric claims", () => {
    const keys = Object.keys(translations.tr.landing).sort();
    for (const [loc, t] of locales) {
      expect(Object.keys(t.landing).sort(), loc).toEqual(keys);
      expect(t.landing.footerCopyright, loc).toBe("© 2026");
      const text = JSON.stringify(t.landing);
      expect(text, loc).not.toMatch(/[₺$€£]|\d+\s*%|%\s*\d|\d+\+|\/(ay|mo|mes|mois)\b/i);
      expect(text, loc).not.toMatch(/@|testimonial/i);
    }
  });
});
