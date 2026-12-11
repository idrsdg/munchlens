"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { prefersReducedMotion } from "@/lib/motion/spring";

/**
 * Açılış imzası: gerçek, üstten çekilmiş bir öğle kasesi fotoğrafı (temiz kart içinde). Görünür olunca küçük not
 * çipleri kılavuz çizgileriyle sırayla gelir, ardından makro özeti kartı yükselir ve toplam kalori bir kez sayar.
 *
 *  - Saf CSS animasyonu + tek kısa sayaç (rAF); WebGL yok. Bir kez oynar, döngü yok.
 *  - Sunucu HTML'i son hâli gösterir (JS yoksa da okunur); hareket azaltılmışsa son hâl sabit kalır.
 *  - Tüm kalori/makro değerleri ÖRNEKTİR; her çipte ve özet kartında "örnek" yazar (tests/landing-claims.test.ts).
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
  p: string; c: string; f: string;
  items: PlateItemText[];
};

type Side = "l" | "r" | "d";
/** Örnek değerler; u, v fotoğrafta 0..1 konum (ızgarayla doğrulandı). */
export const PLATE_SAMPLE: { kcal: number; u: number; v: number; side: Side }[] = [
  { kcal: 20, u: 0.43, v: 0.18, side: "l" },
  { kcal: 160, u: 0.46, v: 0.7, side: "l" },
  { kcal: 110, u: 0.54, v: 0.53, side: "r" },
  { kcal: 90, u: 0.72, v: 0.74, side: "d" },
];
export const PLATE_TOTAL = { kcal: PLATE_SAMPLE.reduce((a, x) => a + x.kcal, 0), p: 9, c: 48, f: 17 };

export default function PhotoHero({ labels, locale, className }: { labels: PhotoHeroLabels; locale: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current, num = numRef.current;
    if (!el || !num || prefersReducedMotion() || typeof IntersectionObserver === "undefined") return;
    el.setAttribute("data-armed", "");
    num.textContent = "0";
    let raf = 0, timer = 0;
    const nf = new Intl.NumberFormat(locale);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      el.setAttribute("data-in", "");
      timer = window.setTimeout(() => {
        const t0 = performance.now(), dur = 900;
        const tick = (now: number) => {
          const k = Math.min(1, (now - t0) / dur), eased = 1 - Math.pow(1 - k, 3);
          num.textContent = nf.format(Math.round(PLATE_TOTAL.kcal * eased));
          if (k < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      }, 1600);
    }, { threshold: 0.35 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); clearTimeout(timer); };
  }, [locale]);

  const macros = [
    { k: labels.p, g: PLATE_TOTAL.p, color: "var(--macro-p)" },
    { k: labels.c, g: PLATE_TOTAL.c, color: "var(--macro-c)" },
    { k: labels.f, g: PLATE_TOTAL.f, color: "var(--macro-f)" },
  ];
  const kcalOf = { p: PLATE_TOTAL.p * 4, c: PLATE_TOTAL.c * 4, f: PLATE_TOTAL.f * 9 };
  const kcalSum = kcalOf.p + kcalOf.c + kcalOf.f;

  return (
    <div ref={ref} className={cn("ml-photo-hero relative mx-auto w-full max-w-[760px] md:pb-10", className)}>
      <figure className="overflow-hidden rounded-[24px] bg-card p-2 shadow-[var(--sh-3)] ring-1 ring-[var(--panel-edge)] md:p-2.5">
        <div className="relative overflow-hidden rounded-[18px]">
          <img
            src="/photos/ogle-kasesi.webp"
            alt={labels.alt}
            width={1400}
            height={934}
            fetchPriority="high"
            decoding="async"
            className="block aspect-[1400/934] w-full object-cover"
          />
          <span className="ml-hero-status absolute right-3 top-3 md:right-auto inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-[11.5px] font-semibold text-[#15181D] shadow-[0_6px_16px_-6px_rgb(21_24_29/35%)] md:left-4 md:top-4">
            <i className="inline-block h-1.5 w-1.5 rounded-full bg-persimmon" />
            {labels.done} · {labels.sample}
          </span>
          <ul aria-label={labels.sampleNote} className="absolute inset-0">
            {PLATE_SAMPLE.map((s, i) => {
              const it = labels.items[i];
              if (!it) return null;
              return (
                <li key={i} className="ml-chip" data-side={s.side} style={{ left: `${s.u * 100}%`, top: `${s.v * 100}%`, "--d": `${300 + i * 260}ms` } as CSSProperties}>
                  <i className="ml-chip-dot" />
                  <i className="ml-chip-line" />
                  <span className="ml-chip-box">
                    {it.name}
                    <small>≈ <b>{s.kcal} kcal</b><span className="ml-chip-note"> · {it.note}</span> · {labels.sample}</small>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </figure>

      {/* Makro özeti (örnek) */}
      <div className="ml-hero-sum relative mx-auto -mt-4 w-[calc(100%-32px)] md:absolute md:mx-0 md:mt-0 rounded-[16px] bg-card p-4 shadow-[var(--sh-3)] ring-1 ring-[var(--panel-edge)] md:-left-8 md:bottom-[-8px] md:w-[260px]">
        <div className="flex items-baseline justify-between">
          <span className="ml-cap">{labels.title}</span>
          <span className="text-[11px] font-medium text-ink-3">{labels.sample}</span>
        </div>
        <p className="mt-2 flex items-baseline gap-1.5">
          <span className="ml-num text-[30px] font-semibold leading-none">≈ <span ref={numRef}>{PLATE_TOTAL.kcal}</span></span>
          <span className="text-[13px] text-ink-2">kcal · {labels.total}</span>
        </p>
        <div className="mt-3 flex h-1.5 overflow-hidden rounded-full bg-muted">
          {macros.map((m, i) => (
            <i key={m.k} style={{ width: `${(Object.values(kcalOf)[i] / kcalSum) * 100}%`, background: m.color }} className="block h-full" />
          ))}
        </div>
        <div className="mt-2.5 grid grid-cols-3 gap-2 text-[12px]">
          {macros.map((m) => (
            <span key={m.k} className="flex items-center gap-1.5 text-ink-2">
              <i className="inline-block h-2 w-2 rounded-full" style={{ background: m.color }} />
              {m.k} <b className="ml-num font-semibold text-foreground">{m.g} g</b>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
