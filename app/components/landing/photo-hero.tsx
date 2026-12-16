"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { prefersReducedMotion } from "@/lib/motion/spring";

/**
 * Açılış imzası: "fotoğraftan veriye" akışı, ilk ekranda tamamı görünür. Masaüstünde yatay: solda gerçek, üstten
 * çekilmiş öğle kasesi fotoğrafı (numaralı işaretler) → ortada kesikli çizgi + "AI" hapı + ok → sağda besin etiketi
 * gibi veri kartı (aynı numaralı satırlar, toplam kalori, makro çubuğu). Mobilde fotoğraf üstte, kart fotoğrafın alt
 * kenarına biner; toplam kalori satırı ilk ekranda kalır. Metin-sol / görsel-sağ kalıbı değil: başlık üstte ortalı.
 *
 *  - Saf CSS animasyonu + kısa sayaç (rAF); WebGL yok. Bir kez oynar, döngü yok.
 *  - Animasyon takılınca hemen başlar (hero her zaman ilk ekranda; görünürlük eşiği beklenmez).
 *    İşaret i belirir → 200 ms sonra kartta aynı numaralı satır belirir → toplam o satırın kalorisi kadar artar.
 *  - Sunucu HTML'i son hâli gösterir (JS yoksa da okunur); hareket azaltılmışsa son hâl sabit kalır.
 *  - Tüm kalori/makro değerleri ÖRNEKTİR; durum rozeti, her satır ve veri kartı "örnek" yazar (tests/landing-claims.test.ts).
 *
 * Fotoğraf: Unsplash License (ticari kullanım serbest); kaynaklar public/photos/KAYNAKLAR.md.
 */
export type PlateItemText = { name: string; note: string };
export type PhotoHeroLabels = {
  title: string;
  alt: string;
  done: string;
  sample: string;
  sampleNote: string;
  total: string;
  analyzing: string;
  p: string; c: string; f: string;
  items: PlateItemText[];
};

/** Örnek değerler; u, v fotoğrafta 0..1 konum (ızgarayla doğrulandı). */
export const PLATE_SAMPLE: { kcal: number; u: number; v: number }[] = [
  { kcal: 20, u: 0.43, v: 0.18 },
  { kcal: 160, u: 0.46, v: 0.7 },
  { kcal: 110, u: 0.54, v: 0.53 },
  { kcal: 90, u: 0.72, v: 0.74 },
];
export const PLATE_TOTAL = { kcal: PLATE_SAMPLE.reduce((a, x) => a + x.kcal, 0), p: 9, c: 48, f: 17 };

/** Zaman çizelgesi (ms): işaret i, satır i (işaretten ROW_LAG sonra). CSS gecikmeleri satır içi --d ile gelir. */
export const PIN_AT = (i: number) => 350 + i * 520;
export const ROW_LAG = 220;

export default function PhotoHero({ labels, locale, className }: { labels: PhotoHeroLabels; locale: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current, num = numRef.current;
    if (!el || !num || prefersReducedMotion()) return;
    el.setAttribute("data-armed", "");
    num.textContent = "0";
    const nf = new Intl.NumberFormat(locale);
    let raf = 0, shown = 0;
    const timers: number[] = [];
    // Her satır geldiğinde toplam o satırın kalorisi kadar artar (işaret → satır → toplam bağı).
    const countTo = (target: number) => {
      cancelAnimationFrame(raf);
      const from = shown, t0 = performance.now(), dur = 380;
      const tick = (now: number) => {
        const k = Math.min(1, (now - t0) / dur), eased = 1 - Math.pow(1 - k, 3);
        shown = Math.round(from + (target - from) * eased);
        num.textContent = nf.format(shown);
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    // Bir sonraki karede başlat: takılı (gizli) hâl boyanır, sonra hemen oynar. Görünürlük eşiği yok.
    raf = requestAnimationFrame(() => el.setAttribute("data-in", ""));
    let sum = 0;
    PLATE_SAMPLE.forEach((s, i) => {
      sum += s.kcal;
      const target = sum;
      timers.push(window.setTimeout(() => countTo(target), PIN_AT(i) + ROW_LAG));
    });
    return () => { cancelAnimationFrame(raf); timers.forEach(clearTimeout); };
  }, [locale]);

  const macros = [
    { k: labels.p, g: PLATE_TOTAL.p, color: "var(--lp-cocoa)" },
    { k: labels.c, g: PLATE_TOTAL.c, color: "var(--lp-butter-deep)" },
    { k: labels.f, g: PLATE_TOTAL.f, color: "var(--lp-tomato)" },
  ];
  const kcalOf = [PLATE_TOTAL.p * 4, PLATE_TOTAL.c * 4, PLATE_TOTAL.f * 9];
  const kcalSum = kcalOf.reduce((a, b) => a + b, 0);

  return (
    <div ref={ref} data-flow="photo-to-data" className={cn("ml-photo-hero relative mx-auto flex w-full flex-col items-center md:flex-row md:items-center md:justify-center", className)}>
      {/* 1 · Fotoğraf */}
      <figure className="ml-flow-photo relative w-full max-w-[520px] shrink-0 rounded-[24px] bg-[var(--lp-cream)] p-2 shadow-[var(--lp-shadow)] md:w-[var(--ml-photo-w)] md:max-w-none md:rounded-[28px] md:p-2.5">
        <div className="relative overflow-hidden rounded-[18px] md:rounded-[20px]">
          <img
            src="/photos/ogle-kasesi.webp"
            alt={labels.alt}
            width={1400}
            height={934}
            fetchPriority="high"
            decoding="async"
            className="block aspect-[1400/934] w-full object-cover"
          />
          <span className="ml-hero-status absolute right-2 top-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--lp-cream)] px-2.5 py-1 text-[11px] md:left-3 md:right-auto md:top-3 md:gap-2 md:px-3 md:py-1.5 md:text-[12px] font-bold text-[var(--lp-cocoa)] shadow-[0_6px_16px_-6px_rgb(59_42_34/40%)]">
            <i className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--lp-tomato)]" />
            {labels.done} · {labels.sample}
          </span>
          <ol aria-hidden className="absolute inset-0">
            {PLATE_SAMPLE.map((s, i) => (
              <li key={i} className="ml-pin" style={{ left: `${s.u * 100}%`, top: `${s.v * 100}%`, "--d": `${PIN_AT(i)}ms` } as CSSProperties}>
                {i + 1}
              </li>
            ))}
          </ol>
        </div>
      </figure>

      {/* 2 · Akış (yalnız masaüstü): sağa akan kesikli çizgi + AI hapı + ok */}
      <div aria-hidden className="ml-flow-link relative hidden h-[60px] w-[150px] shrink-0 items-center justify-center md:flex lg:w-[176px]">
        <i className="ml-flow-line" />
        <span className="ml-flow-node relative inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--lp-cocoa)] px-3 py-1.5 text-[12px] font-bold text-[var(--lp-butter)]">
          <i className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--lp-tomato)]" />
          {labels.analyzing}
        </span>
        <svg viewBox="0 0 12 20" className="ml-flow-arrow absolute right-1 top-1/2 h-5 w-3 -translate-y-1/2"><path d="M2 2l8 8-8 8" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>

      {/* 3 · Yapılandırılmış veri (örnek) — besin etiketi düzeni; mobilde fotoğrafın alt kenarına biner */}
      <div className="ml-hero-sum relative z-[3] -mt-12 w-[92%] max-w-[400px] shrink-0 rounded-[22px] bg-[var(--lp-cream)] p-4 text-left text-[var(--lp-cocoa)] shadow-[var(--lp-shadow)] md:mt-0 md:w-[var(--ml-card-w)] md:max-w-none md:px-5 md:py-4 [@media(min-width:768px)_and_(min-height:840px)]:py-5">
        <div className="flex items-baseline justify-between gap-3">
          <span className="ml-lp-display text-[18px] leading-none">{labels.title}</span>
          <span className="rounded-full bg-[var(--lp-butter)] px-2.5 py-1 text-[11.5px] font-bold">{labels.sample}</span>
        </div>
        <p className="mt-2.5 flex items-baseline gap-2 border-b-[5px] border-[var(--lp-cocoa)] pb-2">
          <span className="ml-num text-[36px] font-extrabold leading-none tracking-[-0.03em]">≈ <span ref={numRef}>{PLATE_TOTAL.kcal}</span></span>
          <span className="text-[13.5px] font-semibold text-[var(--lp-cocoa-2)]">kcal · {labels.total}</span>
        </p>
        <ul aria-label={labels.sampleNote} className="divide-y divide-[var(--lp-rule)]">
          {PLATE_SAMPLE.map((s, i) => {
            const it = labels.items[i];
            if (!it) return null;
            return (
              <li key={i} className="ml-row flex items-center gap-2.5 py-[5px] [@media(min-height:840px)]:py-[7px]" style={{ "--d": `${PIN_AT(i) + ROW_LAG}ms` } as CSSProperties}>
                <b className="grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full bg-[var(--lp-tomato-ink)] text-[11.5px] font-extrabold text-[var(--lp-cream)]">{i + 1}</b>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-bold leading-tight">{it.name}</span>
                  <small className="block truncate text-[12px] font-semibold leading-tight text-[var(--lp-cocoa-2)]">{it.note} · {labels.sample}</small>
                </span>
                <b className="ml-num whitespace-nowrap text-[14px] font-extrabold">≈ {s.kcal} kcal</b>
              </li>
            );
          })}
        </ul>
        <div className="mt-1 border-t-[3px] border-[var(--lp-cocoa)] pt-3">
          <div className="flex h-2 overflow-hidden rounded-full bg-[var(--lp-rule)]">
            {macros.map((m, i) => (
              <i key={m.k} style={{ width: `${(kcalOf[i] / kcalSum) * 100}%`, background: m.color }} className="block h-full" />
            ))}
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2 text-[12.5px] font-semibold">
            {macros.map((m) => (
              <span key={m.k} className="flex items-center gap-1.5 text-[var(--lp-cocoa-2)]">
                <i className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: m.color }} />
                {m.k} <b className="ml-num font-extrabold text-[var(--lp-cocoa)]">{m.g} g</b>
              </span>
            ))}
          </div>
          <p className="mt-2 text-center text-[11.5px] font-semibold text-[var(--lp-cocoa-2)]">{labels.sampleNote}</p>
        </div>
      </div>
    </div>
  );
}
