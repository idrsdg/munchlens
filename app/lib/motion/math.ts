/**
 * Hareket bileşenlerinin saf hesapları (components/motion/*): makro halkası, yemek karolarının fotoğraftaki
 * yerleri ve uçuş yolu, açılan kartın hedef kutusu, zincir hedefleri, CSS yay eğrisi. DOM/React yok;
 * tests/motion.test.ts doğrular.
 */
import { FIXED_DT, isSettled, stepSpring, type Spring, type SpringConfig } from "./spring";

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);
const r3 = (v: number) => Math.round(v * 1000) / 1000;

// ── Makrolar ──────────────────────────────────────────────────────────────────────

export type Macros = { protein: number; carbs: number; fat: number };
export const MACRO_KEYS = ["protein", "carbs", "fat"] as const;
/** Gram başına kalori (Atwater): protein 4, karbonhidrat 4, yağ 9. */
export const KCAL_PER_GRAM: Macros = { protein: 4, carbs: 4, fat: 9 };

const safe = (v: number) => (Number.isFinite(v) && v > 0 ? v : 0);

/** Gramları kaloriye çevirir (geçersiz/negatif değer 0). */
export function macroKcal(m: Macros): Macros {
  return { protein: safe(m.protein) * 4, carbs: safe(m.carbs) * 4, fat: safe(m.fat) * 9 };
}

export function sumMacros(list: readonly Macros[]): Macros {
  return list.reduce<Macros>(
    (a, m) => ({ protein: a.protein + safe(m.protein), carbs: a.carbs + safe(m.carbs), fat: a.fat + safe(m.fat) }),
    { protein: 0, carbs: 0, fat: 0 },
  );
}

export type RingSegment = {
  /** Halkada başlangıç (0..1, saat yönünde, tepe = 0). */
  start: number;
  /** Çizilen uzunluk (0..1); aralık ve yuvarlak uç payı düşülmüş. 0 ise dilim çizilmez. */
  length: number;
};

/**
 * Makro halkası dilimleri. Değerler (kcal) uç uca dizilir ve `capacity`'ye göre ölçeklenir: hepsi gelince halka
 * tam dolar, yolda olanlar için kısmi kalır. `inset` her dilimin iki ucundan düşülen pay (aralığın yarısı +
 * yuvarlak uç), halka çevresinin kesri olarak. Toplam kapasiteyi aşarsa orantılı kısılır (taşma yok).
 */
export function ringSegments(values: readonly number[], capacity: number, inset = 0.012): RingSegment[] {
  const clean = values.map(safe);
  const total = clean.reduce((a, b) => a + b, 0);
  const cap = Math.max(safe(capacity), total, 1e-9);
  let at = 0;
  return clean.map((v) => {
    const frac = v / cap;
    const start = at;
    at += frac;
    const length = frac > inset * 2 ? frac - inset * 2 : 0;
    return { start: r3(start + (length > 0 ? inset : 0)), length: r3(length) };
  });
}

/** SVG çemberinde (pathLength = 100) dilimin çizgi deseni: [dasharray, dashoffset]. */
export function segmentDash(seg: RingSegment): [string, string] {
  return [`${r3(seg.length * 100)} 100`, `${r3(-seg.start * 100)}`];
}

// ── Karolar: fotoğraftaki yerleri ve uçuş ─────────────────────────────────────────

export type Point = { x: number; y: number };
export type Box = { left: number; top: number; width: number; height: number };

/**
 * Tespit edilen yemek karolarının fotoğraf üzerindeki başlangıç yerleri (sol-üst köşe, px). Analiz konum
 * vermediği için deterministik, hafif zikzaklı bir sütun: halka puck'ının bulunduğu sağ-alt bölgeye (avoid)
 * girmez, fotoğraftan taşmaz. Çok karo sığmazsa aralık daralır (üst üste biner, taşmaz).
 */
export function tileSpots(n: number, stage: { width: number; height: number }, tile: { width: number; height: number }, avoid?: Box, pad = 12): Point[] {
  if (n <= 0) return [];
  const usableW = (avoid ? Math.min(stage.width, avoid.left) : stage.width) - pad;
  const zig = Math.max(0, Math.min(56, usableW - tile.width - pad));
  const room = Math.max(0, stage.height - pad * 2 - tile.height);
  const step = n > 1 ? Math.min(tile.height + 8, room / (n - 1)) : 0;
  const top0 = pad + Math.max(0, (room - step * (n - 1)) / 2) * 0.35;
  return Array.from({ length: n }, (_, i) => {
    const x = pad + (i % 2) * zig;
    const y = top0 + step * i;
    return { x: r3(Math.max(0, Math.min(x, stage.width - tile.width))), y: r3(Math.max(0, Math.min(y, stage.height - tile.height))) };
  });
}

/**
 * Karonun uçuş yolu: başlangıçtan hedefe ikinci derece Bézier; kontrol noktası ikisinin üstünde (`arc` px)
 * olduğundan karo önce kalkar, sonra halkaya süzülür. t yayın değeri (taşma için 1'i biraz geçebilir).
 */
export function flightPoint(from: Point, to: Point, t: number, arc = 36): Point {
  const c = { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - arc };
  const u = 1 - t;
  return { x: u * u * from.x + 2 * u * t * c.x + t * t * to.x, y: u * u * from.y + 2 * u * t * c.y + t * t * to.y };
}

/** Uçuşta karonun ölçeği ve görünürlüğü: halkaya yaklaşınca küçülür, son %30'da kaybolur (halkaya karışır). */
export function flightLook(t: number): { scale: number; opacity: number } {
  const c = clamp01(t);
  return { scale: r3(lerp(1, 0.32, c)), opacity: r3(c < 0.7 ? 1 : clamp01((1 - c) / 0.3)) };
}

/** Uçuş "vardı" sayılır mı: halka bu andan itibaren karonun makrolarını alır. */
export const ARRIVE_AT = 0.9;

// ── Açılan kart ve zincir ─────────────────────────────────────────────────────────

/**
 * Açılan kartın, kendi yuvasına göre hedef kutusu (left/top yuvaya göre). Kart yuvanın ÜSTÜNDE büyür
 * (komşular oynamaz); kabın sağına/soluna taşacaksa içeri kaydırılır, altına sığmıyorsa ve yukarı kayınca
 * sığıyorsa yukarı kaydırılır. `slot` ve `container` aynı koordinat sisteminde.
 */
export function expandedBox(slot: Box, container: Box, detailWidth: number, detailHeight: number): Box {
  const width = Math.min(Math.max(detailWidth, slot.width), Math.max(container.width, slot.width));
  const height = Math.max(detailHeight, slot.height);
  let left = slot.left;
  const maxLeft = container.left + container.width - width;
  if (left > maxLeft) left = maxLeft;
  if (left < container.left) left = container.left;
  let top = slot.top;
  const maxTop = container.top + container.height - height;
  if (top > maxTop && maxTop >= container.top) top = maxTop;
  return { left: left - slot.left, top: top - slot.top, width, height };
}

/**
 * Sıralı içerik hedefleri (zamanlayıcı yok, kesilebilir): açılırken her öğe bir öncekinin (ilki ana yayın)
 * eşiği geçmesini bekler; kapanırken hepsi birlikte çekilir.
 */
export function chainTargets(lead: number, followers: readonly number[], opening: boolean, threshold = 0.5): number[] {
  if (!opening) return followers.map(() => 0);
  return followers.map((_, i) => ((i === 0 ? lead : followers[i - 1]) > threshold ? 1 : 0));
}

// ── CSS yay eğrisi ────────────────────────────────────────────────────────────────

/**
 * Yayın 0→1 yolunu CSS `linear()` zamanlama işlevine çevirir (aynı sabit adımlı fizik). Diyalog/çekmece/bildirim
 * gibi tarayıcının (Radix, sonner) giriş-çıkış animasyonu yönettiği yerlerde kullanılır; yay taşması eğride
 * korunur. Dönen süre, yayın oturduğu ana kadardır (ms).
 */
export function springEasing(config: SpringConfig, points = 32): { easing: string; durationMs: number } {
  const s: Spring = { x: 0, v: 0, target: 1, prev: 0, config, precision: 0.001 };
  const xs: number[] = [0];
  let steps = 0;
  while (!isSettled(s) && steps < 120 * 10) {
    stepSpring(s, FIXED_DT);
    xs.push(s.x);
    steps++;
  }
  xs[xs.length - 1] = 1;
  const out: string[] = [];
  for (let i = 0; i < points; i++) {
    // Başta yay hızlı değiştiği için örnekler öne sıklaşır (t²); her nokta gerçek zaman yüzdesiyle yazılır.
    const idx = Math.round(((i / (points - 1)) ** 1.6) * (xs.length - 1));
    const v = Math.round(xs[idx] * 1000) / 1000;
    out.push(i === 0 || i === points - 1 ? String(v) : `${v} ${Math.round((idx / (xs.length - 1)) * 1000) / 10}%`);
  }
  return { easing: `linear(${out.join(", ")})`, durationMs: Math.round(steps * FIXED_DT * 1000) };
}
