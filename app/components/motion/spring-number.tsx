"use client";

import { useLayoutEffect, useRef } from "react";
import { createSpringSystem } from "@/lib/motion/spring";

/**
 * Görünür olunca 0'dan hedefe yayla sayan sayı (kritik sönümlü: hedefi geçmez). Sunucu HTML'inde son değer
 * yazılıdır; hareket azaltılmışsa anında oturur.
 */
export default function SpringNumber({ to, suffix = "", format = (v: number) => Math.round(v).toLocaleString() }: { to: number; suffix?: string; format?: (v: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const sys = createSpringSystem({ onFrame: () => { el.textContent = format(sys.value(s)) + suffix; } });
    const s = sys.add(0, { stiffness: 60, damping: 16 }, Math.max(0.5, to / 2000));
    el.textContent = format(0) + suffix;
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      sys.set(s, to);
      io.disconnect();
    });
    io.observe(el);
    return () => { io.disconnect(); sys.stop(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [to, suffix]);
  return <span ref={ref}>{format(to) + suffix}</span>;
}
