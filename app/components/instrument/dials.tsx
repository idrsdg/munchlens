"use client";

import { useId, useLayoutEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { arcPath, dialAngle, dialScale, dialTicks, polar } from "@/lib/instrument";
import { SPRING_SOFT, createSpringSystem, type Spring, type SpringSystem } from "@/lib/motion/spring";

/**
 * Ölçü aleti kadranları (SVG, WebGL yok): metal çerçeve, sıcak kadran yüzü, çentikler, hedef→max vurgu yayı,
 * mürekkep ibre + persimmon uç. İbre ve alttaki sayı tek yay sisteminden sürülür (kare başına React çizimi yok);
 * açılışta 0'dan sırayla döner, değer değişince o anki hızla yeni değere gider. Hareket azaltılmışsa anında oturur.
 * Erişilebilirlik: her kadran role="img" + "Protein 71 g, hedefin %48'i" gibi etiket; çentikler süs.
 */
export type DialItem = {
  key: string;
  label: string;
  unit: string;
  value: number;
  goal: number;
  /** Büyük sayılar (kcal) tam sayı; gramlar bir ondalık. */
  big?: boolean;
  /** Kadran ölçeği (varsayılan: hedefe göre dialScale). */
  max?: number;
};

const nf = (locale: string, d: number) => new Intl.NumberFormat(locale, { minimumFractionDigits: d, maximumFractionDigits: d });

function shortNum(v: number, locale: string) {
  return v >= 1000 ? `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(v / 1000)}k` : String(Math.round(v));
}

function DialFace({ item, scale, locale, uid }: { item: DialItem; scale: { max: number; minor: number; major: number }; locale: string; uid: string }) {
  const ticks = dialTicks(scale.max, scale.minor, scale.major);
  const g0 = dialAngle(Math.min(item.goal, scale.max), scale.max);
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-bz`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--dial-bezel-a)" />
          <stop offset="0.5" stopColor="var(--dial-bezel-b)" />
          <stop offset="1" stopColor="var(--dial-bezel-c)" />
        </linearGradient>
        <radialGradient id={`${uid}-fc`} cx="0.5" cy="0.38" r="0.62">
          <stop offset="0" stopColor="var(--dial-face-a)" />
          <stop offset="1" stopColor="var(--dial-face-b)" />
        </radialGradient>
      </defs>
      {/* gövde gölgesi + metal çerçeve + yüz */}
      <circle cx="50" cy="51.5" r="47.5" fill="rgb(21 24 29 / 0.10)" />
      <circle cx="50" cy="50" r="47.5" fill={`url(#${uid}-bz)`} />
      <circle cx="50" cy="50" r="43.2" fill={`url(#${uid}-fc)`} />
      <circle cx="50" cy="50" r="43.2" fill="none" stroke="rgb(21 24 29 / 0.10)" strokeWidth="0.8" />
      {/* iz + hedef→max */}
      <path d={arcPath(50, 50, 35, -130, 130)} fill="none" stroke="var(--dial-track)" strokeWidth="2.2" />
      {item.goal < scale.max && <path d={arcPath(50, 50, 35, g0, 130)} fill="none" stroke="var(--persimmon)" strokeWidth="2.2" />}
      {ticks.map((t) => {
        const [x1, y1] = polar(50, 50, 39.5, t.angle);
        const [x2, y2] = polar(50, 50, t.major ? 32.5 : 35.5, t.angle);
        return <line key={t.value} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--dial-ink)" strokeWidth={t.major ? 1.1 : 0.5} />;
      })}
      {ticks.filter((t) => t.major).map((t) => {
        const [x, y] = polar(50, 50, 25.5, t.angle);
        return (
          <text key={`l${t.value}`} x={x} y={y} textAnchor="middle" dominantBaseline="central" className="font-mono" fontSize="5.6" fontWeight={600} fill="var(--dial-ink)">
            {shortNum(t.value, locale)}
          </text>
        );
      })}
      <text x="50" y="69" textAnchor="middle" className="font-sans" fontSize="5.4" fontWeight={700} letterSpacing="0.06em" fill="var(--dial-ink)">
        {item.label.toLocaleUpperCase(locale)}
      </text>
      <text x="50" y="77" textAnchor="middle" className="font-mono" fontSize="4.8" fill="var(--dial-ink-2)">{item.unit}</text>
    </>
  );
}

export default function Dials({
  items, locale = "tr-TR", goalWord = "hedef", play = true, delay = 0.3, className, size = "md",
}: {
  items: DialItem[];
  locale?: string;
  /** "%48 hedef" satırındaki sözcük (i18n). */
  goalWord?: string;
  play?: boolean;
  /** Kadranlar sırayla döner: ilk kadranın gecikmesi (sn); sonrakiler 0,1 sn arayla. */
  delay?: number;
  className?: string;
  size?: "sm" | "md";
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const needles = useRef<(SVGGElement | null)[]>([]);
  const vals = useRef<(HTMLElement | null)[]>([]);
  const pcts = useRef<(HTMLElement | null)[]>([]);
  const m = useRef<{ sys: SpringSystem; s: Spring[] } | null>(null);
  const itemsRef = useRef(items);
  const scales = items.map((it) => (it.max ? { ...dialScale(it.max / 1.25), max: it.max } : dialScale(it.goal)));
  const scalesRef = useRef(scales);

  useLayoutEffect(() => {
    itemsRef.current = items;
    scalesRef.current = scales;
  });

  useLayoutEffect(() => {
    const f1 = nf(locale, 1), f0 = nf(locale, 0);
    const sys = createSpringSystem({
      onFrame: () => {
        const c = m.current;
        if (!c) return;
        c.s.forEach((s, i) => {
          const it = itemsRef.current[i], sc = scalesRef.current[i];
          if (!it || !sc) return;
          const x = Math.max(0, sys.value(s));
          needles.current[i]?.setAttribute("transform", `rotate(${dialAngle(x, sc.max).toFixed(2)} 50 50)`);
          const v = vals.current[i];
          if (v) v.textContent = `${(it.big ? f0 : f1).format(x)} ${it.unit}`;
          const p = pcts.current[i];
          if (p) p.textContent = `%${f0.format(it.goal > 0 ? (x / it.goal) * 100 : 0)} ${goalWord}`;
        });
      },
    });
    m.current = { sys, s: [] };
    return () => { sys.stop(); m.current = null; };
  }, [locale, goalWord]);

  const key = items.map((i) => `${i.key}:${i.value}`).join("|");
  useLayoutEffect(() => {
    const c = m.current;
    if (!c) return;
    while (c.s.length < items.length) c.s.push(c.sys.add(0, SPRING_SOFT, 0.01));
    if (!play) { c.s.forEach((s) => c.sys.jump(s, 0)); return; }
    const timers = items.map((it, i) => window.setTimeout(() => c.sys.set(c.s[i], it.value), (delay + 0.1 * i) * 1000));
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, play]);

  const f1 = nf(locale, 1), f0 = nf(locale, 0);
  return (
    <div className={cn("ml-dials", className)}>
      <div className="grid gap-1 rounded-[12px] bg-[var(--dial-panel)] px-1.5 py-2.5 shadow-[inset_0_1px_0_rgb(255_255_255/0.5),inset_0_0_0_1px_var(--panel-edge)]" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
        {items.map((it, i) => (
          <svg
            key={it.key}
            viewBox="0 0 100 100"
            role="img"
            aria-label={`${it.label} ${(it.big ? f0 : f1).format(it.value)} ${it.unit}, %${f0.format(it.goal > 0 ? (it.value / it.goal) * 100 : 0)} ${goalWord}`}
            className={cn("mx-auto block w-full", size === "sm" ? "max-w-[104px]" : "max-w-[132px]")}
          >
            <DialFace item={it} scale={scales[i]} locale={locale} uid={`${uid}${i}`} />
            <g ref={(el) => { needles.current[i] = el; }} transform="rotate(-130 50 50)">
              <path d="M49.3 56 L49.55 21 L50.45 21 L50.7 56 Z" fill="var(--dial-ink)" />
              <path d="M49.45 23 L49.6 15.5 L50.4 15.5 L50.55 23 Z" fill="var(--persimmon)" />
            </g>
            <circle cx="50" cy="50" r="3.6" fill="var(--dial-hub)" />
            <circle cx="49.4" cy="49.3" r="1.3" fill="var(--dial-bezel-a)" />
          </svg>
        ))}
      </div>
      <div className="mt-3 grid text-center" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
        {items.map((it, i) => (
          <div key={it.key} className="min-w-0">
            <b ref={(el) => { vals.current[i] = el; }} className={cn("ml-num block font-medium leading-none", size === "sm" ? "text-[14px]" : "text-[17px]")}>
              0 {it.unit}
            </b>
            <span ref={(el) => { pcts.current[i] = el; }} className="ml-num mt-1.5 block text-[10.5px] text-ink-3">%0 {goalWord}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
