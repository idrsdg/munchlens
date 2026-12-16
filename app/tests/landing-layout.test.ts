import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Açılış düzeni: başlık ortalı, altında "fotoğraftan veriye" akışı ilk ekranda; sol yazı / sağ görsel bölünmesi yok. Pastel palet yalnız
// .ml-landing kapsamında; metin renkleri her zeminde WCAG AA; yazı tipleri kendi sunucumuzdan.
const root = join(__dirname, "..");
const read = (...p: string[]) => readFileSync(join(root, ...p), "utf8");
const page = read("app", "landing-page.tsx");
const hero = read("components", "landing", "photo-hero.tsx");
const css = read("app", "globals.css");

function lum(hex: string) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const token = (name: string) => css.match(new RegExp(`--lp-${name}: (#[0-9A-F]{6});`))![1];

describe("landing layout: centered photo-to-data flow", () => {
  it("hero is a single centered column, no two-column split anywhere", () => {
    expect(page).toContain('data-layout="centered-flow"');
    expect(page).toMatch(/<Wrap className="flex flex-col items-center text-center">/);
    // Eski bölünme kalıpları: hero'da iki sütunlu ızgara, sol etiket / sağ başlık bölüm başı.
    expect(page).not.toMatch(/grid-cols-\[minmax|md:grid-cols-\[240px_1fr\]|lg:grid-cols-2/);
  });

  it("flow goes photo → link → data card; horizontal on desktop, card overlaps photo on mobile", () => {
    expect(hero).toContain('data-flow="photo-to-data"');
    const iPhoto = hero.indexOf("ml-flow-photo"), iLink = hero.indexOf("ml-flow-link"), iData = hero.indexOf("ml-hero-sum relative");
    expect(iPhoto).toBeGreaterThan(0);
    expect(iLink).toBeGreaterThan(iPhoto);
    expect(iData).toBeGreaterThan(iLink);
    expect(hero).toMatch(/"ml-photo-hero relative mx-auto flex w-full flex-col items-center md:flex-row/);
    expect(hero).toMatch(/ml-flow-link relative hidden [^"]*md:flex/);
    expect(hero).toMatch(/ml-hero-sum relative z-\[3\] -mt-12 [^"]*md:mt-0/);
  });

  it("whole flow fits above the fold: compact headline and spacing scaled by viewport height", () => {
    // 1280x720'de kalori kartının tamamı ilk ekranda (CDP ölçümü: kart alt kenarı 680 px). Başlık yüksekliğe göre büyür.
    expect(css).toMatch(/\.ml-hero-title \{ font-size: 34px; \}/);
    expect(css).toMatch(/@media \(min-width: 768px\) and \(min-height: 840px\) \{\s*\.ml-hero-title \{ font-size: 58px; \}/);
    expect(css).toMatch(/--ml-photo-w: min\(46vw, 540px\)/);
    expect(page).toMatch(/ml-lp-hero relative pb-14 pt-5 md:pb-20 md:pt-4/);
    expect(page).not.toMatch(/md:text-\[78px\]|mt-14 md:mt-20/);
  });

  it("hero animation starts on mount (no visibility threshold) and pins lead their matching rows", () => {
    expect(hero).not.toMatch(/IntersectionObserver|threshold/);
    expect(hero).toMatch(/requestAnimationFrame\(\(\) => el\.setAttribute\("data-in", ""\)\)/);
    expect(hero).toMatch(/"--d": `\$\{PIN_AT\(i\)\}ms`/);
    expect(hero).toMatch(/"--d": `\$\{PIN_AT\(i\) \+ ROW_LAG\}ms`/);
    expect(css).toMatch(/\.ml-photo-hero\[data-in\] \.ml-row \{ animation: ml-chip-box [^}]*animation-delay: var\(--d\); \}/);
  });

  it("features are a bento grid with one large tile", () => {
    expect(page).toMatch(/md:grid-cols-3 md:grid-rows-2/);
    expect(page).toMatch(/i === 0 && "md:col-span-2 md:row-span-2"/);
  });

  it("pastel palette is scoped and text colours pass WCAG AA", () => {
    expect(css).toMatch(/\.ml-landing \{[\s\S]*--lp-peach: #FFD8C2;/);
    const cocoa = token("cocoa"), cocoa2 = token("cocoa-2"), cream = token("cream"), tomatoInk = token("tomato-ink");
    for (const bg of ["peach", "butter", "mint", "cream"]) {
      expect(contrast(cocoa, token(bg)), `cocoa on ${bg}`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(cocoa2, token(bg)), `cocoa-2 on ${bg}`).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrast(cream, tomatoInk)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(tomatoInk, token("peach"))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token("butter"), cocoa)).toBeGreaterThanOrEqual(4.5);
  });

  it("landing fonts are self-hosted (Fraunces headings, Nunito body)", () => {
    const fonts = read("app", "fonts.ts");
    expect(fonts).toContain("nunito-latin-ext-400-normal.woff2");
    for (const w of [400, 600, 700, 800]) {
      expect(existsSync(join(root, "app", "fonts", `nunito-latin-${w}-normal.woff2`))).toBe(true);
      expect(existsSync(join(root, "app", "fonts", `nunito-latin-ext-${w}-normal.woff2`))).toBe(true);
    }
    expect(existsSync(join(root, "app", "fonts", "nunito-OFL.txt"))).toBe(true);
    expect(css).toMatch(/\.ml-landing \{[\s\S]*--ml-font-sans: var\(--font-nunito-l\)/);
    expect(css + page + fonts).not.toMatch(/fonts\.googleapis|fonts\.gstatic/);
  });

  it("shows no plans or prices", () => {
    expect(page).not.toMatch(/fiyatlar|ust-paket|pricing/);
  });
});
