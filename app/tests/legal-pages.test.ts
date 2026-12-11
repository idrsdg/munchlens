import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { privacy, terms, legalUi, LEGAL_PATHS, CONTROLLER, CONTACT_EMAIL } from "@/lib/legal";
import { translations } from "@/lib/i18n";

// Yasal sayfalar: /gizlilik ve /kosullar var, alt bilgi + kayıt bağlantıları çözülüyor, kişisel ad yok,
// veri sorumlusu Mountlayer, fiyat yok, 4 dil tam.
const root = join(__dirname, "..");
const read = (...p: string[]) => readFileSync(join(root, ...p), "utf8");
const LOCALES = ["tr", "en", "es", "fr"] as const;
const all = (d: typeof privacy) => JSON.stringify(d);

describe("legal pages", () => {
  it("route pages exist and render the shared legal page", () => {
    expect(existsSync(join(root, "app", "gizlilik", "page.tsx"))).toBe(true);
    expect(existsSync(join(root, "app", "kosullar", "page.tsx"))).toBe(true);
    expect(read("app", "gizlilik", "page.tsx")).toContain('<LegalPage kind="privacy" />');
    expect(read("app", "kosullar", "page.tsx")).toContain('<LegalPage kind="terms" />');
    expect(LEGAL_PATHS).toEqual({ privacy: "/gizlilik", terms: "/kosullar" });
  });

  it("footer and sign-up links point to existing routes", () => {
    const linkTargets = (src: string) => [...src.matchAll(/href="(\/(?:gizlilik|kosullar))"/g)].map((m) => m[1]);
    for (const file of [["app", "landing-page.tsx"], ["app", "(auth)", "giris", "page.tsx"]]) {
      const targets = linkTargets(read(...file));
      expect(targets.sort(), file.join("/")).toEqual(expect.arrayContaining(["/gizlilik", "/kosullar"]));
      for (const t of targets) expect(existsSync(join(root, "app", t.slice(1), "page.tsx")), t).toBe(true);
    }
  });

  it("legal pages are public (no login redirect)", () => {
    const cfg = read("auth.config.ts");
    expect(cfg).toContain('nextUrl.pathname === "/gizlilik"');
    expect(cfg).toContain('nextUrl.pathname === "/kosullar"');
  });

  it("controller is Mountlayer with the company contact; no personal names, phones or registry numbers", () => {
    expect(CONTROLLER).toBe("Mountlayer");
    expect(CONTACT_EMAIL).toBe("info@mountlayer.com");
    for (const loc of LOCALES) {
      const text = all({ [loc]: privacy[loc] } as never) + JSON.stringify(terms[loc]);
      expect(text, loc).toContain("Mountlayer");
      expect(text, loc).toContain("info@mountlayer.com");
      expect(text, loc).not.toMatch(/İdris|Idris|Dağ\b|idrsdg|idris96/i);
      // Tek e-posta adresi şirket adresi.
      expect(new Set(text.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g)), loc).toEqual(new Set(["info@mountlayer.com"]));
      expect(text, loc).not.toMatch(/\+90|\b0\s?5\d{2}\b|MERSİS|vergi no|ticaret sicil/i);
    }
  });

  it("shows no prices or plan amounts", () => {
    for (const loc of LOCALES) {
      const text = JSON.stringify(privacy[loc]) + JSON.stringify(terms[loc]) + JSON.stringify(legalUi[loc]);
      expect(text, loc).not.toMatch(/[₺$€£]/);
      expect(text, loc).not.toMatch(/\d\s?(TL|TRY|USD|EUR)\b/);
      expect(text, loc).not.toMatch(/\d+[.,]\d{2}\b|\/\s?(ay|month|mes|mois)\b|\bper month\b|aylık|al mes|par mois/i);
    }
  });

  it("every locale has the same structure, the December 2026 date and the not-medical-advice clause", () => {
    for (const doc of [privacy, terms]) {
      for (const loc of LOCALES) {
        expect(doc[loc].sections.length, loc).toBe(doc.tr.sections.length);
        expect(doc[loc].updated, loc).toMatch(/2026/);
      }
    }
    expect(privacy.tr.updated).toBe("Son güncelleme: Aralık 2026");
    expect(terms.tr.updated).toBe("Son güncelleme: Aralık 2026");
    expect(JSON.stringify(terms.tr)).toMatch(/tıbbi tavsiye/);
    expect(JSON.stringify(terms.tr)).toMatch(/İstanbul mahkemeleri/);
    expect(legalUi.tr.translationNote).toBeNull();
    for (const loc of ["en", "es", "fr"] as const) expect(legalUi[loc].translationNote, loc).toBeTruthy();
  });

  it("privacy text matches the code: photos not stored, OpenAI named, no analytics, health data under explicit consent", () => {
    const tr = JSON.stringify(privacy.tr);
    expect(tr).toMatch(/saklanmaz/);
    expect(tr).toMatch(/OpenAI \(ABD\)/);
    expect(read("lib", "openai.ts")).toContain('openai("gpt-4o")');
    expect(tr).toMatch(/GPT-4o/);
    expect(tr).toMatch(/açık rıza/);
    expect(tr).toMatch(/KVKK m\. 11|m\. 11 uyarınca/);
    // Fotoğraf depolamaya yazılmıyor: analiz rotası R2'ye yüklemiyor.
    expect(read("app", "api", "ai", "fotograf-analiz", "route.ts")).not.toMatch(/uploadToR2/);
    // Analitik betiği yok.
    expect(read("app", "layout.tsx")).not.toMatch(/gtag|analytics|plausible|umami|posthog/i);
  });

  it("onboarding asks a separate, unticked health-data consent and the API requires it", () => {
    const client = read("app", "onboarding", "onboarding-client.tsx");
    expect(client).toMatch(/useState\(false\);\n/);
    expect(client).toMatch(/const \[healthConsent, setHealthConsent\] = useState\(false\)/);
    expect(client).toMatch(/type="checkbox"[\s\S]*name="healthConsent"/);
    expect(client).toMatch(/disabled=\{submitting \|\| !healthConsent\}/);
    expect(read("app", "api", "onboarding", "route.ts")).toMatch(/healthConsent: z\.literal\(true\)/);
    for (const [loc, t] of Object.entries(translations)) {
      expect(t.onboarding.healthConsent.length, loc).toBeGreaterThan(80);
      expect(t.onboarding.healthConsent, loc).toMatch(/OpenAI/);
    }
    expect(translations.tr.onboarding.healthConsent).toMatch(/açık rıza veriyorum/);
  });

  it("sign-up line says the user has read the terms and privacy text", () => {
    const a = translations.tr.auth;
    expect(`${a.termsText} ${a.terms}${a.termsAnd}${a.privacy}${a.termsAccept}`).toBe(
      "Kayıt olarak Kullanım Koşulları'nı ve Gizlilik Metni'ni okudum.",
    );
  });
});
