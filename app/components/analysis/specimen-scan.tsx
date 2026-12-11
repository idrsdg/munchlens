"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { assignLabelSlots, coverPoint, energySplit, scanHit, specimenAnchors, type Pt } from "@/lib/instrument";
import { SPRING_UI, createSpringSystem, prefersReducedMotion } from "@/lib/motion/spring";

/**
 * Analiz sonucu imzası — kullanıcının GERÇEK fotoğrafı üzerinde 2B: tarayıcı ışığı fotoğrafı soldan sağa geçer,
 * geçtiği her yemeğin yerine persimmon halka oturur, kılavuz çizgisi çizilir ve numune etiketi damgalanır.
 * Konumlar yapay zekânın döndürdüğü merkezlerden (center 0..1) gelir; yoksa fotoğraf çevresine dengeli dağılır.
 *
 *  - Analiz sürerken tarayıcı döngüde geçer (bekleme göstergesi); sonuç gelince tek, tespitli geçiş yapar.
 *  - Tek yay sistemi + tek zaman çizelgesi; kare yalnız hareket varken. Hareket azaltılmışsa son hâl.
 *  - Etiketler gerçek düğmeler (aria-pressed: seç/kaldır). Fotoğraf + işaretler role="img" + açıklama.
 */
export type ScanFoodItem = {
  name: string;
  portionDescription: string;
  portionGrams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  confidence: number;
  center?: { x: number; y: number } | null;
};

const SCAN_S = 1.5;
const LOOP_S = 1.6;
const PIN = { stiffness: 170, damping: 16 };

export default function SpecimenScan({
  photo, alt, foods, scanning, selected, onToggle, onDone, locale, macroAbbr, children, className,
}: {
  photo: string;
  alt: string;
  /** null: henüz sonuç yok. */
  foods: ScanFoodItem[] | null;
  /** Analiz sürüyor (döngülü tarama). */
  scanning: boolean;
  selected: ReadonlySet<number>;
  onToggle: (i: number) => void;
  /** Tüm etiketler damgalanınca bir kez. */
  onDone?: () => void;
  locale: string;
  macroAbbr: { p: string; c: string; f: string };
  /** Fotoğrafın üstündeki denetimler (ör. kaldır düğmesi). */
  children?: ReactNode;
  className?: string;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const bandRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const labelRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const ctl = useRef<{ start: (n: number) => void; loop: (on: boolean) => void; draw: () => void } | null>(null);
  const doneRef = useRef(onDone);
  const selRef = useRef(selected);
  useLayoutEffect(() => { doneRef.current = onDone; selRef.current = selected; });

  const n = foods?.length ?? 0;
  const anchors = specimenAnchors((foods ?? []).map((f) => f.center ?? null));
  const anchorsRef = useRef<Pt[]>(anchors);
  useLayoutEffect(() => { anchorsRef.current = anchors; });
  const rows = Math.max(1, Math.ceil(n / 2));
  const slots = assignLabelSlots(anchors, rows);
  const slotsRef = useRef(slots);
  useLayoutEffect(() => { slotsRef.current = slots; });
  const order = (side: "l" | "r") => slots.map((s, i) => ({ ...s, i })).filter((s) => s.side === side).sort((a, b) => a.row - b.row).map((s) => s.i);

  useEffect(() => {
    const stage = stageRef.current, ph = photoRef.current, svg = svgRef.current, band = bandRef.current;
    if (!stage || !ph || !svg || !band) return;
    let raf: number | null = null, last: number | null = null, clock = 0, disposed = false;
    let cues: { t: number; fn: () => void }[] = [];
    let mode: "idle" | "loop" | "pass" = "idle", t0 = 0, scan = 0, pinned = 0;
    type It = { hit: boolean; sR: ReturnType<typeof sys.add>; sL: ReturnType<typeof sys.add>; sP: ReturnType<typeof sys.add>; d: string; len: number };
    let items: It[] = [];
    const sys = createSpringSystem({ onFrame: () => {}, scheduler: { request: () => { kick(); return 0; }, cancel: () => {} } });
    const sBand = sys.add(0, SPRING_UI);
    const at = (t: number, fn: () => void) => { cues.push({ t: clock + t, fn }); kick(); };
    const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

    function draw() {
      const pw = ph!.offsetWidth, phh = ph!.offsetHeight, px = ph!.offsetLeft, py = ph!.offsetTop;
      const bv = clamp(sys.value(sBand));
      band!.style.opacity = bv.toFixed(3);
      band!.style.transform = `translate3d(${(scan * pw - band!.offsetWidth / 2).toFixed(1)}px,0,0)`;
      const img = imgRef.current;
      const nat = img && img.naturalWidth ? { w: img.naturalWidth, h: img.naturalHeight } : null;
      const narrow = stage!.clientWidth < 640;
      const pBottom = py + phh;
      items.forEach((it, i) => {
        const g = svg!.querySelector<SVGGElement>(`[data-l="${i}"]`);
        const el = labelRefs.current[i];
        const a = anchorsRef.current[i], slot = slotsRef.current[i];
        if (!g || !el || !a || !slot) return;
        const c = coverPoint(nat, { w: pw, h: phh }, a);
        const A = { x: px + c.x, y: py + c.y };
        // Etiket ve fotoğrafın offsetParent'ı sahnedir (sütunlar konumlandırılmamış).
        const L = { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
        let d: string, B: Pt;
        if (!narrow) {
          const left = slot.side === "l";
          B = { x: left ? L.x + L.w : L.x, y: L.y + 18 };
          const ex = left ? B.x + 22 : B.x - 22;
          d = `M${A.x.toFixed(1)} ${A.y.toFixed(1)} L${ex.toFixed(1)} ${B.y.toFixed(1)} L${B.x.toFixed(1)} ${B.y.toFixed(1)}`;
        } else {
          const bx = Math.max(L.x + 16, Math.min(L.x + L.w - 16, A.x));
          const yy = pBottom + 6 + i * 3;
          B = { x: bx, y: L.y };
          d = `M${A.x.toFixed(1)} ${A.y.toFixed(1)} L${A.x.toFixed(1)} ${yy.toFixed(1)} L${bx.toFixed(1)} ${yy.toFixed(1)} L${bx.toFixed(1)} ${L.y.toFixed(1)}`;
        }
        const path = g.querySelector("path")!;
        if (d !== it.d) { it.d = d; path.setAttribute("d", d); it.len = path.getTotalLength(); path.style.strokeDasharray = `${it.len} ${it.len}`; }
        const r = clamp(sys.value(it.sR)), l = clamp(sys.value(it.sL)), p = sys.value(it.sP);
        const on = selRef.current.has(i);
        const ring = g.querySelector<SVGGElement>(".ring")!;
        const rr = Math.max(14, Math.min(30, pw * 0.055));
        ring.setAttribute("transform", `translate(${A.x.toFixed(1)} ${A.y.toFixed(1)}) scale(${((0.8 + 0.2 * r) * rr / 24).toFixed(3)})`);
        ring.style.opacity = (r * (on ? 1 : 0.35)).toFixed(3);
        g.querySelector<SVGCircleElement>(".a")!.setAttribute("transform", `translate(${A.x.toFixed(1)} ${A.y.toFixed(1)}) scale(${r.toFixed(3)})`);
        g.style.opacity = r > 0.01 ? "1" : "0";
        path.style.strokeDashoffset = String(it.len * (1 - l));
        path.style.opacity = l > 0.002 ? (on ? "1" : "0.35") : "0";
        const end = g.querySelector<SVGCircleElement>(".e")!;
        end.setAttribute("cx", B.x.toFixed(1)); end.setAttribute("cy", B.y.toFixed(1));
        end.style.opacity = l > 0.97 ? "1" : "0";
        const q = 1 - p;
        el.style.opacity = el.getAttribute("aria-pressed") === "false" ? "" : String(clamp(p * 2.6));
        el.style.transform = `translateY(${(-12 * q).toFixed(2)}px) scale(${(1 + 0.06 * q).toFixed(4)})`;
      });
    }

    function step(dt: number) {
      clock += dt;
      const due = cues.filter((c) => c.t <= clock);
      cues = cues.filter((c) => c.t > clock);
      due.sort((a, b) => a.t - b.t).forEach((c) => c.fn());
      let busy = false;
      if (mode === "loop") {
        scan = (((clock - t0) / LOOP_S) % 1.25) - 0.1;
        busy = true;
      } else if (mode === "pass") {
        scan = clamp((clock - t0) / SCAN_S, 0, 1.1);
        items.forEach((it, i) => {
          const a = anchorsRef.current[i];
          if (!it.hit && a && scanHit(scan, a.x)) {
            it.hit = true;
            sys.set(it.sR, 1);
            at(0.1, () => sys.set(it.sL, 1));
            at(0.32, () => {
              sys.set(it.sP, 1);
              if (++pinned === items.length) at(0.18, () => doneRef.current?.());
            });
          }
        });
        if (scan > 0.95 && sBand.target !== 0) sys.set(sBand, 0);
        busy = scan < 1.1;
        if (!busy) mode = "idle";
      }
      return sys.advance(dt) || cues.length > 0 || busy;
    }
    function frame(ts: number) {
      raf = null;
      if (disposed) return;
      const dt = last == null ? 1 / 60 : Math.min((ts - last) / 1000, 0.1);
      last = ts;
      const active = step(dt);
      draw();
      if (active) raf = requestAnimationFrame(frame); else last = null;
    }
    function kick() { if (!disposed && raf == null) raf = requestAnimationFrame(frame); }
    function flush() { for (let i = 0; i < 900 && (cues.length || mode === "pass" || i < 20); i++) step(1 / 60); sys.advance(10); draw(); }

    ctl.current = {
      start(count) {
        cues = [];
        items = Array.from({ length: count }, () => ({ hit: false, sR: sys.add(0, SPRING_UI), sL: sys.add(0, SPRING_UI), sP: sys.add(0, PIN), d: "", len: -1 }));
        pinned = 0;
        if (count === 0) { mode = "idle"; sys.set(sBand, 0); kick(); return; }
        mode = "pass"; t0 = clock; scan = 0;
        sys.set(sBand, 1);
        if (prefersReducedMotion()) flush(); else kick();
      },
      loop(on) {
        if (on) {
          if (prefersReducedMotion()) { sys.set(sBand, 0.6); scan = 0.5; draw(); return; }
          mode = "loop"; t0 = clock; sys.set(sBand, 1); kick();
        } else if (mode === "loop") { mode = "idle"; sys.set(sBand, 0); kick(); }
      },
      draw,
    };
    const ro = new ResizeObserver(() => draw());
    ro.observe(stage);
    return () => { disposed = true; if (raf != null) cancelAnimationFrame(raf); ro.disconnect(); ctl.current = null; };
  }, []);

  useLayoutEffect(() => { ctl.current?.loop(scanning && !foods); }, [scanning, foods]);
  useLayoutEffect(() => { if (foods) ctl.current?.start(foods.length); else ctl.current?.start(0); }, [foods]);
  useLayoutEffect(() => { ctl.current?.draw(); }, [selected]);

  const nf1 = new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const label = (i: number) => {
    const f = foods![i];
    const [ep, ec, ef] = energySplit(f.protein, f.carbs, f.fat);
    const on = selected.has(i);
    return (
      <button
        key={i}
        ref={(el) => { labelRefs.current[i] = el; }}
        type="button"
        aria-pressed={on}
        onClick={() => onToggle(i)}
        style={{ opacity: 0 }}
        className={cn(
          "relative z-[4] w-full origin-top overflow-hidden rounded-[10px] border border-foreground/10 bg-card text-left shadow-[var(--sh-2)] will-change-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-persimmon",
          !on && "!opacity-[0.42]",
        )}
      >
        <span className="flex items-center justify-between px-3 pt-[9px]">
          <span className="inline-flex items-center gap-[7px] font-mono text-[10.5px] font-semibold tracking-[0.04em]">
            <i className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: ef >= ep && ef >= ec ? "var(--macro-f)" : ep >= ec ? "var(--macro-p)" : "var(--macro-c)" }} />
            No. {String(i + 1).padStart(2, "0")}
          </span>
          <span className="font-mono text-[10.5px] text-ink-3">%{Math.round(f.confidence * 100)}</span>
        </span>
        <span className="block px-3 pb-[11px] pt-1.5">
          <span className={cn("block font-display text-[17px] leading-[1.15] tracking-[-0.01em]", !on && "line-through decoration-1")}>{f.name}</span>
          <span className="mt-0.5 block truncate font-display text-[12.5px] italic text-ink-3">{f.portionDescription}</span>
          <span className="mt-2.5 flex items-baseline justify-between font-mono text-[11px] text-ink-3">
            <b className="text-[17px] font-medium tracking-[-0.02em] text-foreground">{Math.round(f.calories)}<small className="ml-[3px] text-[10.5px] text-ink-3">kcal</small></b>
            <span>{Math.round(f.portionGrams)} g</span>
          </span>
          <span className="mt-2 grid grid-cols-3 gap-1.5 font-mono text-[10.5px] text-ink-2">
            {([[macroAbbr.p, f.protein, ep, "var(--macro-p)"], [macroAbbr.c, f.carbs, ec, "var(--macro-c)"], [macroAbbr.f, f.fat, ef, "var(--macro-f)"]] as const).map(([k, v, w, c]) => (
              <span key={k} className="block min-w-0">
                <i className="mb-[5px] block h-[3px] rounded-full" style={{ background: `linear-gradient(90deg, ${c} ${(w * 100).toFixed(1)}%, var(--rule-2) ${(w * 100).toFixed(1)}%)` }} />
                {k} {nf1.format(v)}
              </span>
            ))}
          </span>
        </span>
      </button>
    );
  };

  const desc = foods && foods.length ? `${alt}: ${foods.map((f) => f.name).join(", ")}` : alt;
  return (
    <div
      ref={stageRef}
      className={cn("relative grid grid-cols-2 gap-2.5", n > 0 && "md:grid-cols-[200px_minmax(0,1fr)_200px] md:gap-6", className)}
    >
      <div ref={photoRef} role="img" aria-label={desc} className={cn("relative col-span-2 aspect-[4/3] overflow-hidden rounded-[12px] bg-muted shadow-[var(--sh-2)]", n > 0 && "md:col-span-1 md:col-start-2 md:row-start-1")}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={imgRef} src={photo} alt="" onLoad={() => ctl.current?.draw()} className="absolute inset-0 h-full w-full object-cover" />
        {/* tarayıcı ışığı: yumuşak beyaz bant + ince persimmon çizgi */}
        <div ref={bandRef} aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-[22%] opacity-0 will-change-transform">
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(255_255_255/0),rgb(255_250_240/0.28)_42%,rgb(255_255_255/0.55)_50%,rgb(255_250_240/0.28)_58%,rgb(255_255_255/0))] mix-blend-screen" />
          <div className="absolute inset-y-0 left-1/2 w-px bg-persimmon shadow-[0_0_10px_2px_rgb(224_81_43/0.45)]" />
        </div>
        {children}
      </div>
      {n > 0 && (
        <>
          <div className="col-start-1 flex flex-col justify-around gap-2.5 md:row-start-1">{order("l").map(label)}</div>
          <div className="col-start-2 flex flex-col justify-around gap-2.5 md:col-start-3 md:row-start-1">{order("r").map(label)}</div>
        </>
      )}
      <svg ref={svgRef} aria-hidden className="pointer-events-none absolute inset-0 z-[3] h-full w-full overflow-visible">
        {(foods ?? []).map((_, i) => (
          <g key={i} data-l={i} style={{ opacity: 0 }}>
            <path fill="none" stroke="var(--ink)" strokeWidth={1} strokeLinecap="round" className="drop-shadow-[0_0_1px_rgb(250_249_246/0.9)]" />
            <g className="ring">
              <circle r={24} fill="none" stroke="var(--persimmon)" strokeWidth={1.6} />
              {[45, 135, 225, 315].map((a) => (
                <line key={a} x1={0} y1={-28} x2={0} y2={-33} stroke="var(--persimmon)" strokeWidth={1.6} transform={`rotate(${a})`} />
              ))}
            </g>
            <g className="a">
              <circle r={5} fill="var(--card)" stroke="var(--ink)" strokeWidth={1.2} />
              <circle r={2} fill="var(--persimmon)" />
            </g>
            <circle className="e" r={2.2} fill="var(--ink)" />
          </g>
        ))}
      </svg>
    </div>
  );
}
