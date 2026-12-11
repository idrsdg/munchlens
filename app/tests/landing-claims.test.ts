import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// Ana sayfada doğrulanmamış kullanıcı sayısı, istatistik ya da kullanıcı yorumu yok.
const src = readFileSync(join(__dirname, "..", "app", "landing-page.tsx"), "utf8");

describe("landing page claims", () => {
  it("has no made-up stats or testimonials", () => {
    expect(src).not.toMatch(/2\.000\+|2000000|50000000|500000/);
    expect(src).not.toMatch(/testimonial|socialProof|★/);
  });
});
