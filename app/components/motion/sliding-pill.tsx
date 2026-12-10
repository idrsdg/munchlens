"use client";

import { useLayoutEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { SPRING_UI, createSpringSystem, type Spring, type SpringSystem } from "@/lib/motion/spring";

/**
 * Seçili öğenin arkasındaki gösterge (ortak öğe hareketi): seçim değişince aynı düğüm yeni öğenin yerine
 * yayla kayar ve boyunu alır; çapraz geçiş yok. Uçuşta yeniden seçmek hareketi o anki hızla çevirir.
 *
 * Kullanım: kap `relative` ve `group/pill` sınıflı olur; öğeler `data-pill-key={key}` taşır, gösterge kabın
 * İLK çocuğudur (öğeler üstte kalsın diye öğelere `relative` verilir). Gösterge ölçülene kadar (ilk çizim,
 * sunucu HTML'i) seçili öğe kendi zeminini gösterir: o sınıfa `group-data-[pill-ready]/pill:bg-transparent`
 * eklenir. Kap kayabiliyorsa (yatay gün şeridi) gösterge içerikle birlikte kayar.
 */
export function SlidingPill({ activeKey, className }: { activeKey: string | number | null | undefined; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const m = useRef<{ sys: SpringSystem; x: Spring; y: Spring; w: Spring; h: Spring; placed: boolean } | null>(null);

  // Yay sistemi ölçümden ÖNCE kurulur (aynı türden efektler sırayla çalışır).
  useLayoutEffect(() => {
    const sys = createSpringSystem({
      onFrame: () => {
        const el = ref.current, s = m.current;
        if (!el || !s) return;
        el.style.transform = `translate3d(${sys.value(s.x).toFixed(2)}px, ${sys.value(s.y).toFixed(2)}px, 0)`;
        el.style.width = `${Math.max(0, sys.value(s.w)).toFixed(2)}px`;
        el.style.height = `${Math.max(0, sys.value(s.h)).toFixed(2)}px`;
      },
    });
    m.current = { sys, x: sys.add(0, SPRING_UI, 0.05), y: sys.add(0, SPRING_UI, 0.05), w: sys.add(0, SPRING_UI, 0.05), h: sys.add(0, SPRING_UI, 0.05), placed: false };
    return () => { sys.stop(); m.current = null; };
  }, []);

  useLayoutEffect(() => {
    const el = ref.current, box = el?.parentElement;
    if (!el || !box) return;
    function place(animate: boolean) { // ilk yerleşim zıplar, sonrakiler yayla
      const s = m.current;
      if (!el || !box || !s) return;
      const item = activeKey == null ? null : box.querySelector<HTMLElement>(`[data-pill-key="${CSS.escape(String(activeKey))}"]`);
      if (!item) { el.style.opacity = "0"; return; }
      const br = box.getBoundingClientRect(), ir = item.getBoundingClientRect();
      const x = ir.left - br.left + box.scrollLeft - box.clientLeft;
      const y = ir.top - br.top + box.scrollTop - box.clientTop;
      const go = animate && s.placed ? s.sys.set : s.sys.jump;
      go(s.x, x); go(s.y, y); go(s.w, ir.width); go(s.h, ir.height);
      s.placed = true;
      el.style.opacity = "1";
      box.dataset.pillReady = "";
    }
    place(true);
    const ro = new ResizeObserver(() => place(true));
    ro.observe(box);
    for (const c of Array.from(box.children)) if (c !== el) ro.observe(c);
    return () => ro.disconnect();
  }, [activeKey]);

  return <span ref={ref} aria-hidden style={{ opacity: 0 }} className={cn("pointer-events-none absolute left-0 top-0", className)} />;
}
