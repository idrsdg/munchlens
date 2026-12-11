"use client";

import { useLayoutEffect, useRef } from "react";
import { createSpringSystem, type Spring, type SpringSystem } from "@/lib/motion/spring";

/**
 * Yayla sayan sayı (kritik sönümlü: hedefi geçmez). İlk kez görünür olunca 0'dan sayar (`fromZero`), sonraki
 * değer değişimlerinde o anki değerden yeni değere kayar (kesilebilir). Sunucu HTML'inde son değer yazılıdır;
 * hareket azaltılmışsa anında oturur.
 */
export default function SpringNumber({
  to, suffix = "", prefix = "", decimals = 0, fromZero = true, locale,
}: { to: number; suffix?: string; prefix?: string; decimals?: number; fromZero?: boolean; locale?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const m = useRef<{ sys: SpringSystem; s: Spring; started: boolean } | null>(null);
  const fmt = (v: number) => prefix + (decimals ? v.toFixed(decimals) : Math.round(v).toLocaleString(locale)) + suffix;

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const sys = createSpringSystem({ onFrame: () => { if (m.current) el.textContent = fmt(sys.value(m.current.s)); } });
    const s = sys.add(fromZero ? 0 : to, { stiffness: 60, damping: 16 }, Math.max(0.001, Math.abs(to) / 4000));
    m.current = { sys, s, started: !fromZero };
    if (!fromZero) return () => { sys.stop(); m.current = null; };
    el.textContent = fmt(0);
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting) || !m.current) return;
      m.current.started = true;
      sys.set(s, to);
      io.disconnect();
    });
    io.observe(el);
    return () => { io.disconnect(); sys.stop(); m.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    const c = m.current;
    if (c?.started) c.sys.set(c.s, to);
  }, [to]);

  return <span ref={ref} className="tabular-nums">{fmt(to)}</span>;
}
