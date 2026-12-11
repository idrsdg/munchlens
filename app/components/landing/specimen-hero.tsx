"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { SPRING_SOFT, SPRING_UI, createSpringSystem, prefersReducedMotion } from "@/lib/motion/spring";
import type { FoodKey, TrayWorld } from "./tray-scene";

/**
 * Açılış imzası: 3B numune tepsisi. Tarayıcı ışığı tepsiyi soldan sağa geçer; geçtiği her yemek hafifçe kalkar,
 * çevresine persimmon halka oturur, kılavuz çizgisi çizilir ve numune etiketi "damgalanır". Hepsi bitince toplam
 * satırı yayla sayar.
 *
 *  - three yalnız istemcide ve sahne görünür olunca dinamik yüklenir (ayrı parça; açılış HTML'i hafif kalır).
 *    Yüklenene kadar ve WebGL yoksa aynı kadrajın görseli (plate-fallback.webp) gösterilir.
 *  - TEK WebGL bağlamı, kare yalnız hareket varken çizilir; DPR en çok 1,5; ekran dışındayken çizilmez.
 *  - Tek yay sistemi + tek zaman çizelgesi (prototip app.js ile aynı yöntem). Hareket azaltılmışsa son hâl.
 *  - Etiketler gerçek metin (okunur, çevrilir); sahne role="img" + tek cümlelik açıklama.
 */
export type TrayFoodText = { name: string; latin: string };
export type HeroLabels = {
  plateTitle: string;
  plateAlt: string;
  analyzing: string;
  ready: string;
  total: string;
  p: string; c: string; f: string;
  foods: TrayFoodText[];
};

const FOODS: { key: FoodKey; no: string; g: number; kcal: number; p: number; c: number; f: number; conf: number; area: "l1" | "l2" | "r1" | "r2" }[] = [
  { key: "salad", no: "01", g: 160, kcal: 95, p: 1.8, c: 7.5, f: 6.8, conf: 88, area: "l1" },
  { key: "bulgur", no: "02", g: 180, kcal: 270, p: 6.5, c: 47, f: 6, conf: 91, area: "l2" },
  { key: "chicken", no: "03", g: 150, kcal: 248, p: 46.5, c: 0, f: 5.4, conf: 96, area: "r1" },
  { key: "cacik", no: "04", g: 150, kcal: 75, p: 4.8, c: 6, f: 3.6, conf: 84, area: "r2" },
];
const TOTAL = FOODS.reduce((a, x) => ({ kcal: a.kcal + x.kcal, p: a.p + x.p, c: a.c + x.c, f: a.f + x.f }), { kcal: 0, p: 0, c: 0, f: 0 });
/** Görseldeki işaret noktaları (kadraj en-boyu 1,3005; object-fit: contain ile eşlenir). */
const FALLBACK: Record<FoodKey, [number, number]> = { salad: [0.3218, 0.3597], bulgur: [0.3444, 0.4769], chicken: [0.4707, 0.3674], cacik: [0.7361, 0.4504] };
const FB_ASPECT = 1.3005;
/** Görselde yemeklerin x'i (tarayıcı bunlara göre "tespit" eder). */
const FALLBACK_X: Record<FoodKey, number> = { salad: -1.12, bulgur: -0.9, chicken: -0.1, cacik: 1.6 };
const SCAN_S = 1.7;
const PIN = { stiffness: 170, damping: 16 };
const LIFT = { stiffness: 170, damping: 18 };
const DOMINANT_COLOR = (x: (typeof FOODS)[number]) => {
  const e = { p: x.p * 4, c: x.c * 4, f: x.f * 9 };
  const k = (Object.keys(e) as (keyof typeof e)[]).sort((a, b) => e[b] - e[a])[0];
  return k === "p" ? "var(--macro-p)" : k === "c" ? "var(--macro-c)" : "var(--macro-f)";
};

export default function SpecimenHero({ labels, locale, className }: { labels: HeroLabels; locale: string; className?: string }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const totalRef = useRef<HTMLSpanElement>(null);
  const labelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [ready, setReady] = useState(false);
  const [gl, setGl] = useState<"pending" | "on" | "off">("pending");
  const nf1 = new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const nf0 = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const fmtRef = useRef({ nf0, nf1, labels });
  useEffect(() => { fmtRef.current = { nf0, nf1, labels }; });

  useEffect(() => {
    const stage = stageRef.current, view = viewRef.current, canvas = canvasRef.current, svg = svgRef.current;
    if (!stage || !view || !canvas || !svg) return;
    let world: TrayWorld | null = null;
    let disposed = false;
    let raf: number | null = null, last: number | null = null, clock = 0, visible = false, started = false, loaded = false;
    let cues: { t: number; fn: () => void }[] = [];
    const reduced = prefersReducedMotion();
    const sys = createSpringSystem({ onFrame: () => {}, scheduler: { request: () => { kick(); return 0; }, cancel: () => {} } });
    const at = (t: number, fn: () => void) => { cues.push({ t: clock + t, fn }); kick(); };

    const sScanV = sys.add(0, SPRING_UI);
    const sTotal = sys.add(0, SPRING_SOFT, 0.002);
    const tiltY = sys.add(0, SPRING_SOFT, 0.0005), tiltP = sys.add(0, SPRING_SOFT, 0.0005);
    let scanT0: number | null = null, scanS = 0, pinned = 0;
    const items = FOODS.map((fd) => {
      const g = svg.querySelector<SVGGElement>(`[data-l="${fd.key}"]`)!;
      return {
        fd, g, path: g.querySelector("path")!, a: g.querySelector<SVGCircleElement>(".a")!, ad: g.querySelector<SVGCircleElement>(".ad")!, end: g.querySelector<SVGCircleElement>(".e")!,
        sLift: sys.add(0, LIFT), sRing: sys.add(0, SPRING_UI), sL: sys.add(0, SPRING_UI), sP: sys.add(0, PIN), hit: false, len: -1, d: "",
      };
    });
    const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

    function draw() {
      const narrow = stage!.clientWidth < 720;
      if (world) {
        world.setTilt(sys.value(tiltY), sys.value(tiltP));
        world.setScan(scanS, clamp(sys.value(sScanV)));
        items.forEach((it) => world!.setFood(it.fd.key, sys.value(it.sLift), clamp(sys.value(it.sRing))));
        if (visible) world.render();
      }
      const vx = view!.offsetLeft, vy = view!.offsetTop, vw = view!.offsetWidth, vh = view!.offsetHeight;
      items.forEach((it, i) => {
        let A: [number, number];
        if (world) { const [x, y] = world.project(it.fd.key); A = [vx + x, vy + y]; }
        else {
          const va = vw / vh, iw = va > FB_ASPECT ? vh * FB_ASPECT : vw, ih = va > FB_ASPECT ? vh : vw / FB_ASPECT;
          A = [vx + (vw - iw) / 2 + FALLBACK[it.fd.key][0] * iw, vy + (vh - ih) / 2 + FALLBACK[it.fd.key][1] * ih];
        }
        const el = labelRefs.current[i];
        if (!el) return;
        const L = { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
        const left = it.fd.area[0] === "l";
        let d: string, B: [number, number];
        if (!narrow) {
          B = [left ? L.x + L.w : L.x, L.y + 18];
          const ex = left ? B[0] + 26 : B[0] - 26;
          d = `M${A[0].toFixed(1)} ${A[1].toFixed(1)} L${ex} ${B[1]} L${B[0]} ${B[1]}`;
        } else if (it.fd.area[1] === "1") {
          const bx = Math.max(L.x + 18, Math.min(L.x + L.w - 18, A[0]));
          B = [bx, L.y];
          d = `M${A[0].toFixed(1)} ${A[1].toFixed(1)} L${A[0].toFixed(1)} ${(L.y - 16).toFixed(1)} L${bx.toFixed(1)} ${L.y}`;
        } else {
          const by = L.y + 16, mx = left ? L.x - 7 : L.x + L.w + 7, r = 6, s = left ? -1 : 1;
          B = [left ? L.x : L.x + L.w, by];
          d = `M${A[0].toFixed(1)} ${A[1].toFixed(1)} L${mx - s * r} ${A[1].toFixed(1)} Q${mx} ${A[1].toFixed(1)} ${mx} ${(A[1] + r).toFixed(1)} L${mx} ${by - r} Q${mx} ${by} ${mx - s * r} ${by} L${B[0]} ${B[1]}`;
        }
        if (d !== it.d) { it.d = d; it.path.setAttribute("d", d); it.len = it.path.getTotalLength(); it.path.style.strokeDasharray = `${it.len} ${it.len}`; }
        const ring = clamp(sys.value(it.sRing)), l = clamp(sys.value(it.sL)), p = sys.value(it.sP);
        it.a.setAttribute("cx", String(A[0])); it.a.setAttribute("cy", String(A[1])); it.a.setAttribute("r", String(5 * ring));
        it.ad.setAttribute("cx", String(A[0])); it.ad.setAttribute("cy", String(A[1])); it.ad.setAttribute("r", String(2 * ring));
        it.g.style.opacity = ring > 0.01 ? "1" : "0";
        it.path.style.strokeDashoffset = String(it.len * (1 - l));
        it.path.style.opacity = l > 0.002 ? "1" : "0";
        it.end.setAttribute("cx", String(B[0])); it.end.setAttribute("cy", String(B[1]));
        it.end.style.opacity = l > 0.97 ? "1" : "0";
        const q = 1 - p;
        el.style.opacity = String(clamp(p * 2.6));
        el.style.transform = `translateY(${(-14 * q).toFixed(2)}px) scale(${(1 + 0.08 * q).toFixed(4)})`;
      });
      const x = clamp(sys.value(sTotal), 0, 1.05), { nf0: n0, nf1: n1, labels: lb } = fmtRef.current;
      if (totalRef.current) totalRef.current.textContent = `${n0.format(TOTAL.kcal * x)} kcal · ${lb.p} ${n1.format(TOTAL.p * x)} · ${lb.c} ${n1.format(TOTAL.c * x)} · ${lb.f} ${n1.format(TOTAL.f * x)} g`;
    }

    function step(dt: number) {
      clock += dt;
      const due = cues.filter((c) => c.t <= clock);
      cues = cues.filter((c) => c.t > clock);
      due.sort((a, b) => a.t - b.t).forEach((c) => c.fn());
      let busy = false;
      if (scanT0 != null && scanS < 1) {
        scanS = clamp((clock - scanT0) / SCAN_S);
        const sx = -3.0 + scanS * 6.2;
        items.forEach((it) => {
          const fx = world ? world.foodX(it.fd.key) : FALLBACK_X[it.fd.key];
          if (!it.hit && sx >= fx - 0.15) {
            it.hit = true;
            sys.set(it.sLift, 1); sys.set(it.sRing, 1);
            at(0.12, () => sys.set(it.sL, 1));
            at(0.36, () => {
              sys.set(it.sP, 1);
              if (++pinned === items.length) at(0.2, () => { setReady(true); sys.set(sTotal, 1); });
            });
          }
        });
        if (scanS > 0.94 && sScanV.target !== 0) sys.set(sScanV, 0);
        busy = scanS < 1;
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
      if (active && visible) raf = requestAnimationFrame(frame); else last = null;
    }
    function kick() { if (!disposed && raf == null && visible) raf = requestAnimationFrame(frame); }
    function flush() { for (let i = 0; i < 900 && (cues.length || i < 30 || (scanS < 1 && scanT0 != null)); i++) step(1 / 60); sys.advance(10); draw(); }

    function play() {
      if (started) return;
      started = true;
      at(0.35, () => { scanT0 = clock; sys.set(sScanV, 1); });
      if (reduced) flush(); else kick();
    }

    const io = new IntersectionObserver((e) => {
      visible = e.some((x) => x.isIntersecting);
      if (visible) {
        if (loaded) play();
        kick();
        draw();
      }
    }, { threshold: 0.2 });
    io.observe(stage);
    const ro = new ResizeObserver(() => draw());
    ro.observe(stage);

    const onMove = (e: PointerEvent) => {
      if (reduced || e.pointerType !== "mouse") return;
      sys.set(tiltY, (e.clientX / innerWidth - 0.5) * 0.12);
      sys.set(tiltP, (e.clientY / innerHeight - 0.5) * -0.06);
    };
    const onLeave = () => { sys.set(tiltY, 0); sys.set(tiltP, 0); };
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);

    // ?no3d: WebGL yokmuş gibi (yedek görsel testi).
    const force2d = new URLSearchParams(location.search).has("no3d");
    (force2d ? Promise.resolve(null) : import("./tray-scene").then((m) => m.createTrayWorld(canvas, { label: fmtRef.current.labels.plateTitle.split(" — ")[0] })).catch(() => null))
      .then((w) => {
        if (disposed) { w?.dispose(); return; }
        world = w;
        loaded = true;
        setGl(w ? "on" : "off");
        draw();
        if (visible) play();
      });

    return () => {
      disposed = true;
      if (raf != null) cancelAnimationFrame(raf);
      io.disconnect(); ro.disconnect();
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
      world?.dispose();
    };
    // Sahne bir kez kurulur; metinler fmtRef ile güncel okunur.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const lb = labels;
  return (
    <div className={className}>
      <div className="flex items-baseline justify-between px-0.5 pb-3">
        <span className="font-display text-[16px] italic text-ink-2">{lb.plateTitle}</span>
        <span className="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-ink-2" role="status">
          <i className={cn("inline-block h-1.5 w-1.5 rounded-full", ready ? "bg-ink" : "ml-dot")} />
          {ready ? lb.ready : lb.analyzing}
        </span>
      </div>
      <div ref={stageRef} className="relative grid grid-cols-2 gap-2.5 [grid-template-areas:'v_v'_'l1_r1'_'l2_r2'] md:block md:h-[560px]">
        <div ref={viewRef} role="img" aria-label={lb.plateAlt} className="relative -mx-[18px] aspect-[1.6] [grid-area:v] md:absolute md:inset-0 md:mx-0 md:aspect-auto">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/plate-fallback.webp" alt="" width={728} height={560} className={cn("absolute inset-0 h-full w-full object-contain transition-opacity duration-300", gl === "on" && "opacity-0")} />
          <canvas ref={canvasRef} aria-hidden className={cn("absolute inset-0 block h-full w-full transition-opacity duration-300", gl === "on" ? "opacity-100" : "opacity-0")} />
        </div>
        {FOODS.map((fd, i) => {
          const t = lb.foods[i];
          return (
            <div
              key={fd.key}
              ref={(el) => { labelRefs.current[i] = el; }}
              style={{ opacity: 0, ["--dc" as string]: DOMINANT_COLOR(fd), gridArea: fd.area }}
              className={cn(
                "relative z-[4] origin-top overflow-hidden rounded-[10px] border border-foreground/10 bg-card shadow-[var(--sh-2)] will-change-transform md:absolute md:w-[190px]",
                fd.area === "l1" && "md:left-0 md:top-[34px]", fd.area === "r1" && "md:right-0 md:top-[34px]",
                fd.area === "l2" && "md:bottom-10 md:left-0", fd.area === "r2" && "md:bottom-10 md:right-0",
              )}
            >
              <div className="flex items-center justify-between px-2.5 pt-2 md:px-3 md:pt-[9px]">
                <span className="inline-flex items-center gap-[7px] font-mono text-[10.5px] font-semibold tracking-[0.04em]">
                  <i className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: "var(--dc)" }} />No. {fd.no}
                </span>
                <span className="font-mono text-[10.5px] text-ink-3">%{fd.conf}</span>
              </div>
              <div className="px-2.5 pb-2.5 pt-1.5 md:px-3 md:pb-[11px] md:pt-[7px]">
                <span className="block font-display text-[16px] leading-[1.15] tracking-[-0.01em] md:text-[18px]">{t?.name}</span>
                <span className="mt-0.5 block truncate font-display text-[11.5px] italic text-ink-3 md:text-[12.5px]">{t?.latin}</span>
                <span className="mt-2.5 flex items-baseline justify-between font-mono text-[11px] text-ink-3">
                  <b className="text-[15px] font-medium tracking-[-0.02em] text-foreground md:text-[17px]">{fd.kcal}<small className="ml-[3px] text-[10.5px] text-ink-3">kcal</small></b>
                  <span>{fd.g} g</span>
                </span>
              </div>
            </div>
          );
        })}
        <svg ref={svgRef} aria-hidden className="pointer-events-none absolute inset-0 z-[3] h-full w-full overflow-visible">
          {FOODS.map((fd) => (
            <g key={fd.key} data-l={fd.key} style={{ opacity: 0 }}>
              <path fill="none" className="stroke-ink" strokeWidth={1} strokeLinecap="round" />
              <circle className="a fill-card stroke-ink" strokeWidth={1.2} r={0} />
              <circle className="ad fill-persimmon" r={0} />
              <circle className="e fill-ink" r={2.2} />
            </g>
          ))}
        </svg>
      </div>
      <div className="flex items-baseline justify-between px-0.5 pt-3.5">
        <span className="ml-cap text-ink-3">{lb.total}</span>
        <span ref={totalRef} className="ml-num text-[12.5px] text-ink-2" />
      </div>
    </div>
  );
}
