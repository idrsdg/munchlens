import { describe, it, expect } from "vitest";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

// Amblem v2 (odak köşeleri + hurma): manifest, ikonlar ve paylaşım görselleri yeni dosyalara bakar.
const root = join(__dirname, "..");
const pub = (p: string) => join(root, "public", p.replace(/^\//, ""));
const app = (p: string) => join(root, "app", p);

describe("brand assets", () => {
  it("manifest icons point at existing new icon files, incl. maskable", () => {
    const m = JSON.parse(readFileSync(pub("manifest.json"), "utf8"));
    const srcs = m.icons.map((i: { src: string }) => i.src);
    expect(srcs).toEqual(expect.arrayContaining(["/icon-192.png", "/icon-512.png"]));
    expect(m.icons.some((i: { purpose?: string }) => i.purpose?.includes("maskable"))).toBe(true);
    for (const s of srcs) {
      const file = s === "/apple-icon.png" ? app("apple-icon.png") : pub(s);
      expect(existsSync(file), s).toBe(true);
      expect(statSync(file).size, s).toBeGreaterThan(500);
    }
  });

  it("app icon / og files are static new assets, old generators are gone", () => {
    for (const f of ["icon.svg", "favicon.ico", "apple-icon.png", "opengraph-image.png", "twitter-image.png"]) {
      expect(existsSync(app(f)), f).toBe(true);
    }
    for (const f of ["icon.tsx", "apple-icon.tsx", "opengraph-image.tsx"]) {
      expect(existsSync(app(f)), f).toBe(false);
    }
    const icon = readFileSync(app("icon.svg"), "utf8");
    expect(icon).toContain("#E0512B");
    expect(icon).not.toContain('class="rim"'); // v1 plate-rim emblem is gone
    for (const f of ["brand/mark.svg", "brand/mark-dark.svg", "brand/mark-mono.svg", "brand/mark-animated.svg", "brand/logo-header.svg",
      "brand/logo-header-dark.svg", "brand/app-icon-1024.png", "favicon-32.png"]) {
      expect(existsSync(pub(f)), f).toBe(true);
    }
  });

  it("icons and share images have the expected sizes", () => {
    const dims = (f: string) => { const b = readFileSync(f); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
    expect(dims(app("apple-icon.png"))).toEqual([180, 180]);
    expect(dims(app("opengraph-image.png"))).toEqual([1200, 630]);
    expect(dims(app("twitter-image.png"))).toEqual([1200, 630]);
    expect(dims(pub("icon-192.png"))).toEqual([192, 192]);
    expect(dims(pub("icon-512.png"))).toEqual([512, 512]);
    expect(dims(pub("favicon-32.png"))).toEqual([32, 32]);
  });

  it("metadataBase is the live domain (OG image URLs must not be localhost)", () => {
    const layout = readFileSync(app("layout.tsx"), "utf8");
    expect(layout).toMatch(/metadataBase:\s*new URL\("https:\/\/munchlens\.com"\)/);
  });

  it("logo component, service worker and emails use the new mark", () => {
    const logo = readFileSync(join(root, "components", "brand", "logo.tsx"), "utf8");
    expect(logo).toContain('viewBox="0 0 512 512"');
    expect(logo).toContain("M60 168V106Q60 60 106 60H168"); // focus corner, same path as public/brand/mark.svg
    expect(logo).toContain('cx="256" cy="284" rx="112" ry="104"'); // persimmon
    expect(logo).not.toContain("A188 188");
    expect(readFileSync(pub("brand/mark.svg"), "utf8")).toContain("M60 168V106Q60 60 106 60H168");
    expect(logo).toContain("font-semibold"); // Manrope 600 wordmark, as in logo-header.svg
    const sw = readFileSync(pub("sw.js"), "utf8");
    expect(sw).not.toContain('"/icon.png"');
    expect(sw).toContain("/icon-192.png");
    const email = readFileSync(join(root, "lib", "email.ts"), "utf8");
    expect(email).toContain("/icon-192.png");
    expect(email).not.toMatch(/🍽️<\/div>|👑<\/div>/);
  });
});
