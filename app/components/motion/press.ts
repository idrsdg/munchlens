"use client";

import { useCallback, useMemo, type Ref, type RefCallback } from "react";
import { SPRING_PRESS, createSpringSystem } from "@/lib/motion/spring";

/**
 * Basma ezilmesi: basılı tutulan öğe hafifçe basılır (biraz yassılır) ve bırakınca yayla geri gelir.
 * Fare, dokunma ve klavye (Space/Enter) aynı yolu kullanır. Yalnız CSS `scale` özelliğine yazar; Tailwind'in
 * translate/transform sınıflarıyla çakışmaz. Hareket azaltılmışsa yay anında oturur (görünür ezilme yok).
 */
export function attachPress(el: HTMLElement, amount = 1): () => void {
  const sys = createSpringSystem({
    onFrame: () => {
      const p = sys.value(spring);
      el.style.scale = p > 0.001 ? `${(1 + 0.012 * amount * p).toFixed(4)} ${(1 - 0.045 * amount * p).toFixed(4)}` : "";
    },
  });
  const spring = sys.add(0, SPRING_PRESS);
  const disabled = () => el.matches(":disabled, [aria-disabled='true'], [data-disabled]");
  const down = (e: PointerEvent) => { if (e.button === 0 && !disabled()) sys.set(spring, 1); };
  const up = () => sys.set(spring, 0);
  const key = (e: KeyboardEvent) => { if ((e.key === " " || e.key === "Enter") && !e.repeat && !disabled()) sys.set(spring, 1); };
  el.addEventListener("pointerdown", down);
  for (const t of ["pointerup", "pointerleave", "pointercancel", "keyup", "blur"] as const) el.addEventListener(t, up);
  el.addEventListener("keydown", key);
  return () => {
    sys.stop();
    el.style.scale = "";
    el.removeEventListener("pointerdown", down);
    for (const t of ["pointerup", "pointerleave", "pointercancel", "keyup", "blur"] as const) el.removeEventListener(t, up);
    el.removeEventListener("keydown", key);
  };
}

/** `ref={usePress()}`: öğeye basma ezilmesi ekler. `amount` büyük kartlarda küçültülür (0.5 gibi). */
export function usePress<T extends HTMLElement>(amount = 1): RefCallback<T> {
  return useCallback((el: T | null) => (el ? attachPress(el, amount) : undefined), [amount]);
}

/** Birden çok ref'i birleştirir (React 19 temizleme dönüşlü ref'lerle uyumlu). */
export function useMergedRefs<T>(...refs: (Ref<T> | undefined)[]): RefCallback<T> {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => mergeRefs(...refs), refs);
}

export function mergeRefs<T>(...refs: (Ref<T> | undefined)[]): RefCallback<T> {
  return (el: T | null) => {
    const cleanups = refs.map((r) => {
      if (typeof r === "function") {
        const c = r(el);
        return typeof c === "function" ? c : () => r(null);
      }
      if (r) {
        (r as { current: T | null }).current = el;
        return () => { (r as { current: T | null }).current = null; };
      }
      return () => {};
    });
    return () => cleanups.forEach((c) => c());
  };
}
