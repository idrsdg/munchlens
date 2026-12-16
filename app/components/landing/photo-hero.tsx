"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { prefersReducedMotion } from "@/lib/motion/spring";

/**
 * Açılış imzası: "fotoğraftan veriye" akışı, dikey ve ortalı. Üstte gerçek, üstten çekilmiş öğle kasesi fotoğrafı
 * (numaralı işaretler), ortada aşağı akan kesikli çizgi + "AI" düğümü, altta besin etiketi gibi yapılandırılmış veri
 * kartı (aynı numaralı satırlar, toplam kalori, makro çubuğu). Sol-sağ bölünme yok.
 *
 *  - Saf CSS animasyonu + tek kısa sayaç (rAF); WebGL yok. Bir kez oynar, döngü yok.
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
      }, 1700);
    }, { threshold: 0.2 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); clearTimeout(timer); };
  }, [locale]);

  const macros = [
    { k: labels.p, g: PLATE_TOTAL.p, color: "var(--lp-cocoa)" },
    { k: labels.c, g: PLATE_TOTAL.c, color: "var(--lp-butter-deep)" },
    { k: labels.f, g: PLATE_TOTAL.f, color: "var(--lp-tomato)" },
  ];
  const kcalOf = [PLATE_TOTAL.p * 4, PLATE_TOTAL.c * 4, PLATE_TOTAL.f * 9];
  const kcalSum = kcalOf.reduce((a, b) => a + b, 0);

  return (
    <div ref={ref} data-flow="photo-to-data" className={cn("ml-photo-hero relative mx-auto flex w-full flex-col items-center", className)}>
      {/* 1 · Fotoğraf */}
      <figure className="ml-flow-photo relative w-full max-w-[680px] rounded-[28px] bg-[var(--lp-cream)] p-2.5 shadow-[var(--lp-shadow)] md:p-3">
        <div className="relative overflow-hidden rounded-[20px]">
          <img
            src="/photos/ogle-kasesi.webp"
            alt={labels.alt}
            width={1400}
            height={934}
            fetchPriority="high"
            decoding="async"
            className="block aspect-[1400/934] w-full object-cover"
          />
          <span className="ml-hero-status absolute right-3 top-3 md:right-auto md:left-4 inline-flex items-center gap-2 rounded-full bg-[var(--lp-cream)] px-3 py-1.5 text-[12px] font-bold text-[var(--lp-cocoa)] shadow-[0_6px_16px_-6px_rgb(59_42_34/40%)] md:top-4">
            <i className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--lp-tomato)]" />
            {labels.done} · {labels.sample}
          </span>
          <ol aria-hidden className="absolute inset-0">
            {PLATE_SAMPLE.map((s, i) => (
              <li key={i} className="ml-pin" style={{ left: `${s.u * 100}%`, top: `${s.v * 100}%`, "--d": `${250 + i * 200}ms` } as CSSProperties}>
                {i + 1}
              </li>
            ))}
          </ol>
        </div>
      </figure>

      {/* 2 · Akış: aşağı inen kesikli çizgi + AI düğümü + ok */}
      <div aria-hidden className="ml-flow-link relative flex h-[132px] w-full flex-col items-center md:h-[150px]">
        <i className="ml-flow-line" />
        <span className="ml-flow-node absolute top-1/2 -translate-y-1/2 inline-flex items-center gap-2 rounded-full bg-[var(--lp-cocoa)] px-4 py-2 text-[12.5px] font-bold text-[var(--lp-butter)]">
          <i className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--lp-tomato)]" />
          {labels.analyzing}
        </span>
        <svg viewBox="0 0 20 12" className="ml-flow-arrow absolute bottom-0 h-3 w-5"><path d="M2 2l8 8 8-8" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>

      {/* 3 · Yapılandırılmış veri (örnek) — besin etiketi düzeni */}
      <div className="ml-hero-sum w-full max-w-[440px] text-left rounded-[24px] bg-[var(--lp-cream)] p-5 text-[var(--lp-cocoa)] shadow-[var(--lp-shadow)] md:p-6">
        <div className="flex items-baseline justify-between gap-3">
          <span className="ml-lp-display text-[20px] leading-none">{labels.title}</span>
          <span className="rounded-full bg-[var(--lp-butter)] px-2.5 py-1 text-[11.5px] font-bold">{labels.sample}</span>
        </div>
        <p className="mt-4 flex items-baseline gap-2 border-b-[6px] border-[var(--lp-cocoa)] pb-3">
          <span className="ml-num text-[44px] font-extrabold leading-none tracking-[-0.03em]">≈ <span ref={numRef}>{PLATE_TOTAL.kcal}</span></span>
          <span className="text-[14px] font-semibold text-[var(--lp-cocoa-2)]">kcal · {labels.total}</span>
        </p>
        <ul aria-label={labels.sampleNote} className="divide-y divide-[var(--lp-rule)]">
          {PLATE_SAMPLE.map((s, i) => {
            const it = labels.items[i];
            if (!it) return null;
            return (
              <li key={i} className="ml-row flex items-center gap-3 py-2.5" style={{ "--d": `${900 + i * 120}ms` } as CSSProperties}>
                <b className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[var(--lp-tomato-ink)] text-[12px] font-extrabold text-[var(--lp-cream)]">{i + 1}</b>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-bold leading-tight">{it.name}</span>
                  <small className="block text-[12.5px] font-semibold text-[var(--lp-cocoa-2)]">{it.note} · {labels.sample}</small>
                </span>
                <b className="ml-num text-[15px] font-extrabold">≈ {s.kcal} kcal</b>
              </li>
            );
          })}
        </ul>
        <div className="mt-2 border-t-[3px] border-[var(--lp-cocoa)] pt-4">
          <div className="flex h-2.5 overflow-hidden rounded-full bg-[var(--lp-rule)]">
            {macros.map((m, i) => (
              <i key={m.k} style={{ width: `${(kcalOf[i] / kcalSum) * 100}%`, background: m.color }} className="block h-full" />
            ))}
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-[13px] font-semibold">
            {macros.map((m) => (
              <span key={m.k} className="flex items-center gap-1.5 text-[var(--lp-cocoa-2)]">
                <i className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: m.color }} />
                {m.k} <b className="ml-num font-extrabold text-[var(--lp-cocoa)]">{m.g} g</b>
              </span>
            ))}
          </div>
          <p className="mt-4 text-center text-[12px] font-semibold text-[var(--lp-cocoa-2)]">{labels.sampleNote}</p>
        </div>
      </div>
    </div>
  );
}
