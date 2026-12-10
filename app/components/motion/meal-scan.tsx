"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import {
  ARRIVE_AT, MACRO_KEYS, clamp01, flightLook, flightPoint, macroKcal, ringSegments, segmentDash, sumMacros, tileSpots,
  type Macros, type Point,
} from "@/lib/motion/math";
import { SPRING_SOFT, SPRING_TILE, SPRING_UI, createSpringSystem, type Spring, type SpringSystem } from "@/lib/motion/spring";

/**
 * MunchLens imzası: fotoğraf analiz edilince tespit edilen yemekler fotoğraftan karo olarak kalkar, sırayla makro
 * halkasına (protein / karbonhidrat / yağ) uçar ve halka her varışta yayla dolar. Seçim değişince (öğe
 * kaldırma) halka o anki hızla yeniden hedeflenir.
 *
 *  - Hareket tek yay sisteminden (lib/motion/spring.ts) gelir; kare başına React çizimi yok (doğrudan stil).
 *    Zincir zamanlayıcısız: her karo bir öncekinin kalkmasını/uçuşunu izler (kesilebilir).
 *  - Karolar süs (aria-hidden); gerçek seçim düğmeleri sayfadaki listede kalır. Halka `role="img"` + etiket.
 *  - prefers-reduced-motion: her şey hedefine anında oturur (birkaç kare içinde son hâl).
 *  - Halka puck'ı buzlu cam: arkasındaki fotoğrafı gerçekten bulandırır.
 */
export type ScanFood = Macros & { name: string; calories: number };
export type ScanLabels = { protein: string; carbs: string; fat: string; kcal: string; ring: string };

export const MACRO_COLORS: Record<(typeof MACRO_KEYS)[number], string> = { protein: "#3b82f6", carbs: "#f59e0b", fat: "#f43f5e" };

const RING_R = 40;
const RING_W = 9;
/** Dilim ucundan düşülen pay: yuvarlak uç (kalınlık/2) + aralığın yarısı, çevre kesri olarak. */
const RING_INSET = (RING_W / 2) / (2 * Math.PI * RING_R) + 0.006;

type TileMotion = { lift: Spring; fly: Spring; arrived: boolean };
type State = {
  sys: SpringSystem;
  puck: Spring;
  hold: Spring;
  tiles: TileMotion[];
  ring: Spring[];
  kcal: Spring;
  playing: boolean;
  spots: Point[];
  ringCenter: Point;
  tile: { width: number; height: number };
  retarget: () => void;
  draw: () => void;
};

export default function MealScan({
  photo, alt, foods, selected, labels, play = true, playKey = 0, onArrive, legend = true, className, stageClassName, children,
}: {
  photo: string;
  alt: string;
  /** null: henüz analiz yok (yalnız fotoğraf). */
  foods: ScanFood[] | null;
  /** Halkaya sayılacak öğeler (varsayılan: hepsi). */
  selected?: ReadonlySet<number>;
  labels: ScanLabels;
  /** false iken sahne bekler (ör. açılış sayfasında görünür olana kadar). */
  play?: boolean;
  /** Değişince sahne baştan oynar. */
  playKey?: number;
  onArrive?: (index: number) => void;
  legend?: boolean;
  className?: string;
  stageClassName?: string;
  /** Fotoğrafın üstündeki denetimler (ör. kaldır düğmesi). */
  children?: ReactNode;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const puckRef = useRef<HTMLDivElement>(null);
  const tilesRef = useRef<HTMLDivElement>(null);
  const segRefs = useRef<(SVGCircleElement | null)[]>([]);
  const kcalRef = useRef<HTMLSpanElement>(null);
  const legendRef = useRef<HTMLDivElement>(null);
  const st = useRef<State | null>(null);
  const foodsRef = useRef(foods);
  const selRef = useRef(selected);
  const arriveRef = useRef(onArrive);
  const capRef = useRef(1);

  // Kare döngüsünün okuduğu güncel props (çizim sırasında ref yazılmaz).
  useLayoutEffect(() => {
    foodsRef.current = foods;
    selRef.current = selected;
    arriveRef.current = onArrive;
    const k = macroKcal(sumMacros(foods ?? []));
    capRef.current = Math.max(1, k.protein + k.carbs + k.fat);
  });

  // Yay sistemi + çizim (kurulum bir kez).
  useLayoutEffect(() => {
    function render() {
      const s = st.current;
      if (!s) return;
      const { sys } = s;

      // Zincir: puck → karolar sırayla kalkar → kısa bekleme → sırayla uçar → varınca halka dolar.
      if (s.playing) {
        const lifted = s.tiles.every((t) => sys.value(t.lift) > 0.9);
        s.tiles.forEach((t, i) => {
          const prevLift = i === 0 ? sys.value(s.puck) : sys.value(s.tiles[i - 1].lift);
          if (t.lift.target === 0 && prevLift > (i === 0 ? 0.35 : 0.55)) sys.set(t.lift, 1);
        });
        if (lifted && s.hold.target === 0) sys.set(s.hold, 1);
        s.tiles.forEach((t, i) => {
          const ready = sys.value(s.hold) > 0.55 && (i === 0 || sys.value(s.tiles[i - 1].fly) > 0.42);
          if (t.fly.target === 0 && ready) sys.set(t.fly, 1);
          if (!t.arrived && t.fly.x >= ARRIVE_AT) {
            t.arrived = true;
            retarget();
            arriveRef.current?.(i);
          }
        });
      }

      const puck = puckRef.current;
      if (puck) {
        const p = sys.value(s.puck);
        puck.style.opacity = clamp01(p * 1.6).toFixed(3);
        puck.style.transform = `scale(${(0.72 + 0.28 * p).toFixed(4)})`;
      }

      const tileEls = tilesRef.current?.children;
      s.tiles.forEach((t, i) => {
        const el = tileEls?.[i] as HTMLElement | undefined;
        const spot = s.spots[i];
        if (!el || !spot) return;
        const lift = sys.value(t.lift), fly = sys.value(t.fly);
        const cx = spot.x + s.tile.width / 2, cy = spot.y + s.tile.height / 2 - 6 * lift;
        const at = flightPoint({ x: cx, y: cy }, s.ringCenter, fly);
        const look = flightLook(fly);
        el.style.transform = `translate3d(${(at.x - s.tile.width / 2).toFixed(2)}px, ${(at.y - s.tile.height / 2).toFixed(2)}px, 0) scale(${((1 + 0.05 * clamp01(lift)) * look.scale).toFixed(4)})`;
        el.style.opacity = (clamp01(lift * 1.8) * look.opacity).toFixed(3);
        const l = clamp01(lift) * (1 - clamp01(fly));
        el.style.boxShadow = `inset 0 1px 0 var(--glass-rim), 0 ${(2 + 10 * l).toFixed(1)}px ${(8 + 18 * l).toFixed(1)}px -8px rgb(60 40 20 / ${(0.18 + 0.22 * l).toFixed(3)})`;
      });

      const vals = s.ring.map((r) => sys.value(r));
      ringSegments(vals, capRef.current, RING_INSET).forEach((seg, i) => {
        const c = segRefs.current[i];
        if (!c) return;
        const [dash, off] = segmentDash(seg);
        c.setAttribute("stroke-dasharray", dash);
        c.setAttribute("stroke-dashoffset", off);
        c.style.opacity = seg.length > 0 ? "1" : "0";
      });
      const lg = legendRef.current;
      if (lg) {
        const all = s.tiles.length > 0 && s.tiles.every((t) => t.arrived);
        if (all) lg.dataset.in = ""; else delete lg.dataset.in;
      }
      if (kcalRef.current) kcalRef.current.textContent = String(Math.max(0, Math.round(sys.value(s.kcal))));
    }

    /** Halka hedefleri: varmış VE seçili öğelerin makroları. */
    function retarget() {
      const s = st.current;
      if (!s) return;
      const fs = foodsRef.current ?? [];
      const sel = selRef.current;
      const counted = fs.filter((_, i) => s.tiles[i]?.arrived && (!sel || sel.has(i)));
      const k = macroKcal(sumMacros(counted));
      MACRO_KEYS.forEach((key, i) => { if (s.ring[i].target !== k[key]) s.sys.set(s.ring[i], k[key]); });
      const kc = counted.reduce((a, f) => a + (Number.isFinite(f.calories) ? f.calories : 0), 0);
      if (s.kcal.target !== kc) s.sys.set(s.kcal, kc);
    }

    const sys = createSpringSystem({ onFrame: render });
    st.current = {
      sys,
      puck: sys.add(0, SPRING_SOFT),
      hold: sys.add(0, SPRING_SOFT, 0.01),
      tiles: [],
      ring: MACRO_KEYS.map(() => sys.add(0, SPRING_UI, 0.05)),
      // Sayı taşmasın (gerçek toplamı geçip geri dönmesin): kritik sönümlü.
      kcal: sys.add(0, { stiffness: 170, damping: 27 }, 0.05),
      playing: false,
      spots: [],
      ringCenter: { x: 0, y: 0 },
      tile: { width: 140, height: 38 },
      retarget,
      draw: render,
    };
    return () => { sys.stop(); st.current = null; };
  }, []);

  // Ölçüm: karoların fotoğraftaki yerleri ve halka merkezi (sahne boyu değişince yeniden).
  useLayoutEffect(() => {
    const stage = stageRef.current, puck = puckRef.current;
    if (!stage || !puck) return;
    function measure() {
      const s = st.current;
      if (!s || !stage || !puck) return;
      const w = stage.clientWidth, h = stage.clientHeight;
      const tileW = Math.round(Math.min(156, Math.max(112, w * 0.42)));
      s.tile = { width: tileW, height: 38 };
      const pr = { left: puck.offsetLeft, top: puck.offsetTop, width: puck.offsetWidth, height: puck.offsetHeight };
      s.ringCenter = { x: pr.left + pr.width / 2, y: pr.top + pr.height / 2 };
      s.spots = tileSpots(foods?.length ?? 0, { width: w, height: h }, s.tile, pr);
      const els = tilesRef.current?.children;
      if (els) for (const el of Array.from(els)) (el as HTMLElement).style.width = `${tileW}px`;
      s.draw(); // yeni ölçüyle bir kare çiz (yayların hedefine dokunmadan)
    }
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [foods]);

  // Oynat / baştan oynat.
  useLayoutEffect(() => {
    const s = st.current;
    if (!s) return;
    const n = foods?.length ?? 0;
    for (const t of s.tiles) { s.sys.jump(t.lift, 0); s.sys.jump(t.fly, 0); }
    s.tiles = Array.from({ length: n }, (_, i) => s.tiles[i] ?? { lift: s.sys.add(0, { stiffness: 170, damping: 14 }), fly: s.sys.add(0, SPRING_TILE, 0.002), arrived: false });
    for (const t of s.tiles) { s.sys.jump(t.lift, 0); s.sys.jump(t.fly, 0); t.arrived = false; }
    s.sys.jump(s.hold, 0);
    s.ring.forEach((r) => s.sys.jump(r, 0));
    s.sys.jump(s.kcal, 0);
    s.sys.jump(s.puck, 0);
    s.playing = false;
    if (n > 0 && play) {
      s.playing = true;
      s.sys.set(s.puck, 1);
    }
  }, [foods, play, playKey]);

  // Seçim değişti: halka o anki hızla yeniden hedeflenir.
  useEffect(() => {
    st.current?.retarget();
  }, [selected]);

  const totals = foods ? sumMacros(foods.filter((_, i) => !selected || selected.has(i))) : null;
  const totalKcal = foods ? Math.round(foods.filter((_, i) => !selected || selected.has(i)).reduce((a, f) => a + f.calories, 0)) : 0;
  const ringLabel = totals
    ? `${labels.ring}: ${totalKcal} ${labels.kcal} · ${labels.protein} ${Math.round(totals.protein)}g · ${labels.carbs} ${Math.round(totals.carbs)}g · ${labels.fat} ${Math.round(totals.fat)}g`
    : labels.ring;

  return (
    <div className={className}>
      <div ref={stageRef} className={cn("relative h-56 overflow-hidden rounded-2xl bg-muted", stageClassName)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo} alt={alt} className="absolute inset-0 h-full w-full object-cover" />
        {/* Okunurluk için alttan çok hafif ılık gölge (süs değil, karolar ve halka fotoğrafın üstünde). */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />

        <div ref={tilesRef} aria-hidden className="pointer-events-none absolute inset-0">
          {(foods ?? []).map((f, i) => (
            <div
              key={`${f.name}-${i}`}
              className="ml-glass absolute left-0 top-0 flex h-[38px] items-center gap-2 rounded-xl px-2.5 will-change-transform"
              style={{ opacity: 0, transformOrigin: "50% 50%" }}
            >
              <span className="min-w-0 flex-1 truncate text-xs font-semibold text-foreground">{f.name}</span>
              <span className="shrink-0 text-[11px] font-bold tabular-nums text-primary">{Math.round(f.calories)}</span>
            </div>
          ))}
        </div>

        <div
          ref={puckRef}
          role="img"
          aria-label={ringLabel}
          className="ml-glass absolute bottom-3 right-3 aspect-square w-[min(124px,46%)] rounded-full"
          style={{ opacity: 0 }}
        >
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden>
            <circle cx="50" cy="50" r={RING_R} fill="none" stroke="currentColor" strokeWidth={RING_W} className="text-white/45 dark:text-white/10" />
            {MACRO_KEYS.map((k, i) => (
              <circle
                key={k}
                ref={(el) => { segRefs.current[i] = el; }}
                cx="50" cy="50" r={RING_R} fill="none" pathLength={100}
                stroke={MACRO_COLORS[k]} strokeWidth={RING_W} strokeLinecap="round"
                strokeDasharray="0 100" style={{ opacity: 0 }}
              />
            ))}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
            <span ref={kcalRef} className="text-lg font-black tabular-nums text-foreground">0</span>
            <span className="mt-0.5 text-[10px] font-medium text-muted-foreground">{labels.kcal}</span>
          </div>
        </div>

        {children}
      </div>

      {legend && totals && (
        <div ref={legendRef} className="ml-rise mt-2.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {MACRO_KEYS.map((k) => (
            <span key={k} className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ background: MACRO_COLORS[k] }} />
              {labels[k]} <b className="font-semibold tabular-nums text-foreground">{Math.round(totals[k])}g</b>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
