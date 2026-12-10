"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { SPRING_UI, createSpringSystem } from "@/lib/motion/spring";

/**
 * İçeriği büyüyüp küçüldükçe (alan eklenir, bölüm açılır/kapanır) kabın yüksekliği yayla izler; içerik
 * zıplamaz. İlk ölçüm anında oturur. Taşma (yay) sırasında içerik kesilmesin diye kap yalnız hareket
 * ederken `overflow: hidden` olur. Hareket azaltılmışsa anında.
 */
export default function SpringHeight({ children, className }: { children: ReactNode; className?: string }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const o = outer.current, i = inner.current;
    if (!o || !i) return;
    const sys = createSpringSystem({
      onFrame: (settled) => {
        if (settled) { o.style.height = ""; o.style.overflow = ""; return; }
        o.style.height = `${Math.max(0, sys.value(h)).toFixed(2)}px`;
        o.style.overflow = "hidden";
      },
    });
    const h = sys.add(i.offsetHeight, SPRING_UI, 0.3);
    const ro = new ResizeObserver(() => {
      const next = i.offsetHeight;
      if (Math.abs(next - h.target) < 0.5) return;
      sys.set(h, next);
    });
    ro.observe(i);
    return () => { ro.disconnect(); sys.stop(); };
  }, []);
  return (
    <div ref={outer} className={className}>
      <div ref={inner} className={cn("flow-root")}>{children}</div>
    </div>
  );
}
