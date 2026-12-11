/**
 * Ölçü aleti geometrisi (saf; DOM yok — testler tests/instrument.test.ts).
 *
 *  - Kadran: 260° tarama, ibre 0'da sol altta, max'ta sağ altta. Hedef→max aralığı vurgu yayıyla işaretlenir.
 *  - Numune etiketleri: analiz ekranında gerçek fotoğrafın üstündeki işaret noktaları (yapay zekânın verdiği
 *    konum varsa o, yoksa fotoğraf çevresine dengeli dağılım) ve etiket sütunlarına giden kılavuz çizgileri.
 */
export const DIAL_SWEEP = 260;

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

/** Değer → ibre açısı (derece; 0 = saat 12 yönü, saat yönünde pozitif). Hafif taşma payı: -2 %…104 %. */
export function dialAngle(value: number, max: number, sweep = DIAL_SWEEP): number {
  const f = max > 0 ? clamp(value / max, -0.02, 1.04) : 0;
  return -sweep / 2 + f * sweep;
}

/** Kutupsal → SVG koordinatı (açı saat 12'den saat yönünde). */
export function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
  const a = ((deg - 90) * Math.PI) / 180;
  // 3 haneye yuvarla: sunucu ve tarayıcı Math.cos/sin son hanede ayrışabiliyor (hydration)
  return [round3(cx + Math.cos(a) * r), round3(cy + Math.sin(a) * r)];
}

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

/** İki açı arasındaki yay için SVG yolu. */
export function arcPath(cx: number, cy: number, r: number, fromDeg: number, toDeg: number): string {
  const [x1, y1] = polar(cx, cy, r, fromDeg);
  const [x2, y2] = polar(cx, cy, r, toDeg);
  const large = Math.abs(toDeg - fromDeg) > 180 ? 1 : 0;
  const sweep = toDeg > fromDeg ? 1 : 0;
  return `M${x1.toFixed(2)} ${y1.toFixed(2)} A${r} ${r} 0 ${large} ${sweep} ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

export type Tick = { value: number; angle: number; major: boolean };

/** Kadran çentikleri: her `minor` adımda bir, `major` katlarında büyük (etiketli). */
export function dialTicks(max: number, minor: number, major: number, sweep = DIAL_SWEEP): Tick[] {
  if (!(max > 0) || !(minor > 0)) return [];
  const out: Tick[] = [];
  const n = Math.round(max / minor);
  for (let i = 0; i <= n; i++) {
    const value = Math.min(max, i * minor);
    const q = value / major;
    out.push({ value, angle: dialAngle(value, max, sweep), major: Math.abs(q - Math.round(q)) < 1e-6 });
  }
  return out;
}

/** Kadran ölçeği: hedefe göre okunur bir üst sınır ve çentik adımları (ör. hedef 120 g → max 150, 10/50). */
export function dialScale(goal: number): { max: number; minor: number; major: number } {
  const g = Math.max(1, goal);
  const raw = g * 1.25;
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  const steps = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  const unit = steps.find((s) => s * pow >= raw) ?? 10;
  const max = Number((unit * pow).toPrecision(6));
  // Büyük çentik: max'ı tam bölen ve 3–5 etiket veren ilk "yuvarlak" adım (1, 2, 2.5, 5 × 10^k).
  let major = max;
  outer: for (let k = pow / 10; k <= pow * 10; k *= 10) {
    for (const m of [1, 2, 2.5, 5]) {
      const step = Number((m * k).toPrecision(6));
      const q = max / step;
      if (Math.abs(q - Math.round(q)) < 1e-9 && q <= 5 && q >= 2) { major = step; break outer; }
    }
  }
  const minor = Number((major / 5).toPrecision(6));
  return { max, minor, major };
}

export type Pt = { x: number; y: number };

/**
 * Fotoğraftaki işaret noktaları (0..1). Yapay zekâ konum verdiyse o kullanılır (kenarlara yapışmasın diye
 * içeri çekilir); vermediyse noktalar fotoğrafın ortasında bir elips üstüne dengeli dağıtılır.
 */
export function specimenAnchors(centers: readonly (Pt | null | undefined)[]): Pt[] {
  const n = centers.length;
  return centers.map((c, i) => {
    if (c && Number.isFinite(c.x) && Number.isFinite(c.y)) return { x: clamp(c.x, 0.08, 0.92), y: clamp(c.y, 0.1, 0.9) };
    if (n === 1) return { x: 0.5, y: 0.5 };
    const a = -Math.PI / 2 + Math.PI / n + (i / n) * Math.PI * 2;
    return { x: 0.5 + Math.cos(a) * 0.24, y: 0.5 + Math.sin(a) * 0.2 };
  });
}

/**
 * Etiket yerleşimi: her numune sol ya da sağ sütuna, kendi yüksekliğine en yakın sıraya. Sol yarıdakiler sola,
 * sağdakiler sağa; bir taraf fazla dolarsa taşan, karşı tarafa geçer. Sütun içinde yukarıdan aşağı sıralıdır
 * (kılavuz çizgileri kesişmez). Dönen: her numune için { side, row }.
 */
export function assignLabelSlots(anchors: readonly Pt[], rowsPerSide: number): { side: "l" | "r"; row: number }[] {
  const idx = anchors.map((_, i) => i);
  const left = idx.filter((i) => anchors[i].x < 0.5).sort((a, b) => anchors[a].x - anchors[b].x);
  const right = idx.filter((i) => anchors[i].x >= 0.5).sort((a, b) => anchors[b].x - anchors[a].x);
  // Fazlası, ortaya en yakın olandan başlayarak karşı tarafa geçer.
  while (left.length > rowsPerSide && right.length < rowsPerSide) right.push(left.pop()!);
  while (right.length > rowsPerSide && left.length < rowsPerSide) left.push(right.pop()!);
  const out: { side: "l" | "r"; row: number }[] = new Array(anchors.length);
  for (const [side, list] of [["l", left], ["r", right]] as const) {
    list.sort((a, b) => anchors[a].y - anchors[b].y).forEach((i, row) => { out[i] = { side, row }; });
  }
  return out;
}

/** Kılavuz çizgisi: işaret noktasından etiket kenarına iki kırılımlı yol (yatay son parça 26 px). */
export function leaderPath(a: Pt, b: Pt, side: "l" | "r"): string {
  const ex = side === "l" ? b.x + 26 : b.x - 26;
  return `M${a.x.toFixed(1)} ${a.y.toFixed(1)} L${ex.toFixed(1)} ${b.y.toFixed(1)} L${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
}

/** Tarayıcı ışığının o anda geçtiği yatay konum (0..1) ve bir noktanın "tespit" anı. */
export function scanHit(scan: number, anchorX: number, lead = 0.04): boolean {
  return scan >= anchorX - lead;
}

/** Enerji dağılımı (kcal oranı) yüzdeleri: protein·4, karb·4, yağ·9. Toplam 0 ise eşit değil 0 döner. */
export function energySplit(p: number, c: number, f: number): [number, number, number] {
  const e = [Math.max(0, p) * 4, Math.max(0, c) * 4, Math.max(0, f) * 9];
  const t = e[0] + e[1] + e[2];
  return t > 0 ? [e[0] / t, e[1] / t, e[2] / t] : [0, 0, 0];
}

/**
 * object-fit: cover ile çizilen fotoğrafta, görüntü koordinatı (0..1) → kutu içi piksel. Fotoğrafın doğal
 * boyutu bilinmiyorsa (henüz yüklenmedi) kutuya doğrudan eşlenir.
 */
export function coverPoint(nat: { w: number; h: number } | null, box: { w: number; h: number }, p: Pt): Pt {
  if (!nat || nat.w <= 0 || nat.h <= 0) return { x: p.x * box.w, y: p.y * box.h };
  const s = Math.max(box.w / nat.w, box.h / nat.h);
  const dw = nat.w * s, dh = nat.h * s;
  return { x: (box.w - dw) / 2 + p.x * dw, y: (box.h - dh) / 2 + p.y * dh };
}
