"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { chainTargets, clamp01, expandedBox, lerp, type Box } from "@/lib/motion/math";
import { SPRING_PRESS, SPRING_UI, createSpringSystem, prefersReducedMotion, type Spring, type SpringSystem } from "@/lib/motion/spring";

/**
 * Yerinde açılan karolar. Küçük karo (simge, ad, kalori) yuvasının ÜSTÜNDE büyüyüp ayrıntıya dönüşür:
 *  - Komşular oynamaz: yuva (li) sabit boyda; kart yuvanın üstünde büyür, kaba sığmazsa içeri kayar.
 *  - Ortak öğe: ad ve kalori aynı DOM düğümü, yeni yerine yolculuk eder (çapraz geçiş yok).
 *  - Tek ana yay + zincirli satırlar (lib/motion/spring.ts); uçuşta yeniden basmak hareketi o anki hızla çevirir.
 *  - Erişilebilirlik: başlık gerçek düğme (aria-expanded), Esc ve dışarı tıklama kapatır, kapalıyken ayrıntı
 *    `inert`. Hareket azaltılmışsa anında açılır/kapanır.
 */
export type ExpandTileItem = {
  id: string;
  title: string;
  /** Başlığın altındaki kısa değer (ör. "180 kcal"); açılınca sağ üste taşınır. */
  meta: string;
  icon: ReactNode;
  /** Ayrıntı satırları (sırayla girer). */
  rows: ReactNode[];
};

const PAD = 10;
const SLOT_H = 56;
const HEAD_H = 56;
const DETAIL_W = 300;
const TITLE_SCALE = 1.08;
const META_SCALE = 1.22;
const TEXT_LEFT = 50; // simge (32) + boşluklar

type Geo = { slotW: number; box: Box; metaW: number };
type Motion = { sys: SpringSystem; p: Spring; press: Spring; rows: Spring[]; geo: Geo | null; opening: boolean };

function ExpandTile({ item, open, dimmed, onToggle }: { item: ExpandTileItem; open: boolean; dimmed: boolean; onToggle: () => void }) {
  const bodyId = useId();
  const slotRef = useRef<HTMLLIElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLButtonElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);
  const metaRef = useRef<HTMLSpanElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const motion = useRef<Motion | null>(null);
  const rowCount = item.rows.length;

  useLayoutEffect(() => {
    function render() {
      const m = motion.current;
      const card = cardRef.current, body = bodyRef.current;
      if (!m || !card || !body) return;
      const { sys } = m;
      const press = sys.value(m.press);
      card.style.scale = press > 0.001 ? `${(1 + 0.008 * press).toFixed(4)} ${(1 - 0.03 * press).toFixed(4)}` : "";
      const g = m.geo;
      if (!g) return;

      const p = sys.value(m.p);
      const targets = chainTargets(p, m.rows.map((s) => sys.value(s)), m.opening, 0.45);
      m.rows.forEach((s, i) => { if (s.target !== targets[i]) sys.set(s, targets[i]); });

      const atRest = m.p.target === 0 && m.p.x === 0 && m.p.v === 0 && m.rows.every((s) => s.target === 0 && s.x === 0);
      if (atRest) {
        delete card.dataset.active;
        for (const k of ["left", "top", "width", "height"] as const) card.style[k] = "";
        for (const el of [titleRef.current, metaRef.current]) { if (el) { el.style.transform = ""; el.style.maxWidth = ""; } }
        return;
      }
      card.dataset.active = "";
      const b = g.box, pc = clamp01(p);
      card.style.left = `${lerp(0, b.left, p).toFixed(2)}px`;
      card.style.top = `${lerp(0, b.top, p).toFixed(2)}px`;
      card.style.width = `${lerp(g.slotW, b.width, p).toFixed(2)}px`;
      card.style.height = `${lerp(SLOT_H, b.height, p).toFixed(2)}px`;

      // Ad biraz büyür ve dikeyde ortalanır; kalori adın altından sağ üste geçer (aynı düğüm).
      if (titleRef.current) {
        titleRef.current.style.transform = `translate(0, ${(6 * p).toFixed(2)}px) scale(${lerp(1, TITLE_SCALE, p).toFixed(4)})`;
        titleRef.current.style.maxWidth = `${lerp(g.slotW - TEXT_LEFT - PAD, b.width - TEXT_LEFT - PAD * 2 - g.metaW * META_SCALE - 8, pc).toFixed(1)}px`;
      }
      if (metaRef.current) {
        const dx = (b.width - PAD - g.metaW * META_SCALE - TEXT_LEFT) * p;
        metaRef.current.style.transform = `translate(${dx.toFixed(2)}px, ${(-12 * p).toFixed(2)}px) scale(${lerp(1, META_SCALE, p).toFixed(4)})`;
      }
      Array.from(body.children).forEach((el, i) => {
        const s = m.rows[i];
        if (!s) return;
        const r = sys.value(s);
        (el as HTMLElement).style.opacity = clamp01(r).toFixed(3);
        (el as HTMLElement).style.transform = `translate(0, ${((1 - r) * 8).toFixed(2)}px)`;
      });
    }

    const sys = createSpringSystem({ onFrame: render });
    motion.current = {
      sys, geo: null, opening: false,
      p: sys.add(0, SPRING_UI, 0.0005),
      press: sys.add(0, SPRING_PRESS),
      rows: Array.from({ length: rowCount }, () => sys.add(0, { stiffness: 210, damping: 22 })),
    };
    return () => { sys.stop(); motion.current = null; };
  }, [rowCount]);

  useEffect(() => {
    const m = motion.current;
    const slot = slotRef.current, card = cardRef.current, body = bodyRef.current;
    if (!m || !slot || !card || !body) return;
    if (!open && !m.geo) return;

    function measure() {
      if (!m || !slot || !card || !body || !slot.parentElement) return;
      const sr = slot.getBoundingClientRect();
      const cr = slot.parentElement.getBoundingClientRect();
      const width = Math.min(cr.width, Math.max(sr.width, DETAIL_W));
      card.style.setProperty("--xt-body-w", `${width - PAD * 2}px`);
      m.geo = {
        slotW: sr.width,
        metaW: metaRef.current?.offsetWidth ?? 0,
        // Kart ızgaranın altına (sonraki içeriğin üstüne) taşabilir; yalnız ekranın altında kalmasın.
        box: expandedBox(sr, { left: cr.left, top: cr.top, width: cr.width, height: Math.max(cr.height, window.innerHeight - cr.top) }, width, HEAD_H + body.offsetHeight + PAD),
      };
      return sr;
    }

    m.opening = open;
    if (open) {
      const sr = measure();
      if (sr && m.geo) {
        const overflow = sr.top + m.geo.box.top + m.geo.box.height + 16 - window.innerHeight + (window.innerWidth < 768 ? 72 : 0);
        if (overflow > 0) window.scrollBy({ top: overflow, behavior: prefersReducedMotion() ? "auto" : "smooth" });
      }
    } else if (body.contains(document.activeElement)) {
      headRef.current?.focus({ preventScroll: true });
    }
    m.sys.set(m.p, open ? 1 : 0);
    if (!open) return;
    const ro = new ResizeObserver(() => { measure(); if (motion.current) motion.current.sys.set(motion.current.p, 1); });
    ro.observe(slot);
    return () => ro.disconnect();
  }, [open]);

  const press = (v: number) => { const m = motion.current; if (m) m.sys.set(m.press, v); };

  return (
    <li ref={slotRef} className="relative transition-opacity duration-200" style={{ height: SLOT_H, opacity: dimmed ? 0.45 : 1 }}>
      <div
        ref={cardRef}
        data-xt-card
        data-open={open}
        className="absolute left-0 top-0 h-full w-full overflow-hidden rounded-xl border border-border bg-muted/40 [contain:layout_paint] data-[active]:z-20 data-[open=true]:z-[21] data-[open=true]:bg-card data-[open=true]:shadow-xl data-[open=true]:border-primary/30 hover:border-primary/30 transition-[background-color,border-color,box-shadow] duration-200"
      >
        <button
          ref={headRef}
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={onToggle}
          onPointerDown={() => press(1)} onPointerUp={() => press(0)} onPointerLeave={() => press(0)} onPointerCancel={() => press(0)}
          className="group absolute left-0 top-0 block h-14 w-full text-left [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset rounded-xl"
        >
          <span className="pointer-events-none absolute left-2.5 top-3 flex h-8 w-8 items-center justify-center rounded-lg bg-orange-100 dark:bg-orange-950">{item.icon}</span>
          <span ref={titleRef} className="pointer-events-none absolute top-[11px] origin-top-left truncate text-xs font-medium group-hover:text-primary" style={{ left: TEXT_LEFT, maxWidth: `calc(100% - ${TEXT_LEFT + PAD}px)` }}>{item.title}</span>
          <span ref={metaRef} className="pointer-events-none absolute top-[29px] origin-top-left whitespace-nowrap text-[10px] text-muted-foreground tabular-nums" style={{ left: TEXT_LEFT }}>{item.meta}</span>
        </button>
        <div
          ref={bodyRef}
          id={bodyId}
          inert={!open}
          className="invisible absolute space-y-2 [[data-active]_&]:visible"
          style={{ left: PAD, top: HEAD_H, width: "var(--xt-body-w, calc(100% - 20px))" }}
        >
          {item.rows.map((row, i) => <div key={i} style={{ opacity: 0 }}>{row}</div>)}
        </div>
      </div>
    </li>
  );
}

export default function ExpandTiles({ items, label, className }: { items: ExpandTileItem[]; label: string; className?: string }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (openId == null) return;
    const onDown = (e: PointerEvent) => {
      const card = listRef.current?.querySelector('[data-xt-card][data-open="true"]');
      if (card && e.target instanceof Node && !card.contains(e.target)) setOpenId(null);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpenId(null); };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", onDown); document.removeEventListener("keydown", onKey); };
  }, [openId]);

  return (
    <ul ref={listRef} aria-label={label} className={className ?? "relative grid grid-cols-2 gap-2"}>
      {items.map((item) => (
        <ExpandTile
          key={item.id} item={item} open={openId === item.id} dimmed={openId != null && openId !== item.id}
          onToggle={() => setOpenId((cur) => (cur === item.id ? null : item.id))}
        />
      ))}
    </ul>
  );
}
