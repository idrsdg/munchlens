"use client";

import { useLayoutEffect, useRef, type ElementType, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Görünür olunca 10 px yükselerek gelir (aynı yayın CSS eğrisi). Sunucu HTML'i görünür kalır: yalnız
 * hidrasyondan sonra ekranın altında kalan öğeler bekletilir (data-pending), görününce bir kez oynar.
 * `order` küçük sıralı gecikme verir (aynı satırdaki kartlar).
 */
export default function Reveal({ children, className, order = 0, as: Tag = "div" }: { children: ReactNode; className?: string; order?: number; as?: ElementType }) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) return; // zaten görünür: dokunma
    el.dataset.pending = "";
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      el.dataset.in = "";
      io.disconnect();
    }, { rootMargin: "0px 0px -40px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} className={cn("ml-reveal", className)} style={order ? { animationDelay: `${order * 70}ms` } : undefined}>
      {children}
    </Tag>
  );
}
