/**
 * Yay (spring) — MunchLens hareket dilinin TEK ortak hareket kaynağı (components/motion/*, ui/button, ui/progress).
 *
 * Kurallar:
 *  - Sabit zaman adımı (1/120 sn). Hareket ham requestAnimationFrame farkıyla sürülmez: 60 Hz ve 120 Hz ekranda
 *    aynı yol izlenir; kare arası kalan süre doğrusal ara değerle (alpha) çizilir, titreme olmaz.
 *  - Kesilebilir: uçuş sırasında yeni hedef verilirse konum ve HIZ korunur (sıçrama yok).
 *  - prefers-reduced-motion: hedefe anında oturur.
 *  - Hepsi durunca kare döngüsü de durur (boşta, ekran dışında ya da gizli sekmede iş yapılmaz; gizli sekmede
 *    tarayıcı zaten kare vermez, dönüşte tek karelik süre MAX_FRAME ile sınırlanır).
 *
 * Saf modül: DOM'a yalnız varsayılan zamanlayıcı ve matchMedia için, o da çağrı anında dokunur (testte sahtesi verilir).
 */
export type SpringConfig = { stiffness: number; damping: number; mass?: number };

/** Arayüz öğeleri (kart, gösterge, halka dilimi): çabuk, hafif taşma. */
export const SPRING_UI: SpringConfig = { stiffness: 170, damping: 18 };
/** Büyük nesneler (sayfa kartı, halka puck): daha yumuşak. */
export const SPRING_SOFT: SpringConfig = { stiffness: 90, damping: 14 };

/** Basma ezilmesi (düğme, karo): sert ve çabuk, taşma yok denecek kadar az. */
export const SPRING_PRESS: SpringConfig = { stiffness: 320, damping: 24 };
/** Yemek karoları: biraz daha canlı (taşma küçük kalır, ~%9). */
export const SPRING_TILE: SpringConfig = { stiffness: 150, damping: 15 };

export const FIXED_DT = 1 / 120;
/** Tek karede işlenecek en uzun süre (sn): sekme geri gelince yay ileri fırlamasın. */
export const MAX_FRAME = 0.1;
const NOMINAL_FRAME = 1 / 60;

export type Spring = {
  /** Fizik konumu (son sabit adım). Çizimde `SpringSystem.value` kullanılır. */
  x: number;
  v: number;
  target: number;
  /** Bir önceki adımın konumu (ara değer için). */
  prev: number;
  config: SpringConfig;
  /** Durma eşiği: hedefe uzaklık ve hız bunun altındaysa yay oturmuş sayılır. */
  precision: number;
};

export type Scheduler = { request: (cb: (timeMs: number) => void) => number; cancel: (id: number) => void };

/** Yarı örtük Euler ile tek sabit adım (dt küçük ve sabit olduğu için kararlı). */
export function stepSpring(s: Spring, dt: number = FIXED_DT): void {
  const mass = s.config.mass ?? 1;
  const accel = (-s.config.stiffness * (s.x - s.target) - s.config.damping * s.v) / mass;
  s.prev = s.x;
  s.v += accel * dt;
  s.x += s.v * dt;
}

export function isSettled(s: Spring): boolean {
  return Math.abs(s.x - s.target) < s.precision && Math.abs(s.v) < s.precision * 10;
}

/** Kullanıcı "hareketi azalt" istemiş mi (her çağrıda yeniden okunur; sunucuda false). */
export function prefersReducedMotion(): boolean {
  const mm = (globalThis as { matchMedia?: (q: string) => { matches: boolean } }).matchMedia;
  return typeof mm === "function" ? mm.call(globalThis, "(prefers-reduced-motion: reduce)").matches : false;
}

function defaultScheduler(): Scheduler {
  const g = globalThis as { requestAnimationFrame?: (cb: (t: number) => void) => number; cancelAnimationFrame?: (id: number) => void };
  return {
    request: (cb) => (g.requestAnimationFrame ? g.requestAnimationFrame(cb) : 0),
    cancel: (id) => g.cancelAnimationFrame?.(id),
  };
}

export type SpringSystem = {
  /** Yeni yay (başlangıçta durgun). */
  add: (initial: number, config?: SpringConfig, precision?: number) => Spring;
  /** Yeni hedef: konum ve hız korunur; hareket azaltılmışsa anında oturur. */
  set: (s: Spring, target: number) => void;
  /** Hareketsiz yerleştir (ölçüm değişti, ilk kurulum). */
  jump: (s: Spring, value: number) => void;
  /** Çizilecek değer (son iki adım arasında ara değer). */
  value: (s: Spring) => number;
  /** Süreyi sabit adımlarla işler; hâlâ hareket varsa true. (Döngü ve testler aynı yolu kullanır.) */
  advance: (seconds: number) => boolean;
  /** Kare döngüsü çalışıyor mu. */
  readonly running: boolean;
  /** Döngüyü durdur (bileşen kaldırılırken). */
  stop: () => void;
};

/**
 * Bir bileşenin yayları + tek kare döngüsü. `onFrame(settled)` her çizimde bir kez çağrılır; içinden `set`
 * çağrılabilir (zincirleme/gecikmeli hedefler) — döngü yeni hedef için kendiliğinden sürer.
 */
export function createSpringSystem(opts: { onFrame: (settled: boolean) => void; scheduler?: Scheduler; reducedMotion?: () => boolean }): SpringSystem {
  const springs: Spring[] = [];
  const reduced = opts.reducedMotion ?? prefersReducedMotion;
  let scheduler: Scheduler | null = opts.scheduler ?? null;
  let frame: number | null = null;
  let last: number | null = null;
  let acc = 0;
  let dirty = false;

  const settle = (s: Spring) => { s.x = s.target; s.prev = s.target; s.v = 0; };

  function advance(seconds: number): boolean {
    acc += Math.min(Math.max(seconds, 0), MAX_FRAME);
    while (acc >= FIXED_DT) {
      for (const s of springs) stepSpring(s, FIXED_DT);
      acc -= FIXED_DT;
    }
    let active = false;
    for (const s of springs) {
      if (isSettled(s)) settle(s);
      else active = true;
    }
    if (!active) acc = 0;
    return active;
  }

  function tick(timeMs: number) {
    frame = null;
    const dt = last == null ? NOMINAL_FRAME : (timeMs - last) / 1000;
    last = timeMs;
    dirty = false;
    let active = advance(dt);
    opts.onFrame(!active);
    // onFrame içinde yeni hedef verildiyse (zincir) döngü sürer.
    if (dirty) active = true;
    if (active) wake();
    else last = null;
  }

  function wake() {
    if (frame != null) return;
    scheduler ??= defaultScheduler();
    frame = scheduler.request(tick);
  }

  return {
    add(initial, config = SPRING_UI, precision = 0.001) {
      const s: Spring = { x: initial, v: 0, target: initial, prev: initial, config, precision };
      springs.push(s);
      return s;
    },
    set(s, target) {
      s.target = target;
      if (reduced()) settle(s);
      dirty = true;
      wake();
    },
    jump(s, value) {
      s.target = value;
      settle(s);
      dirty = true;
      wake();
    },
    value: (s) => s.prev + (s.x - s.prev) * Math.min(1, acc / FIXED_DT),
    advance,
    get running() { return frame != null; },
    stop() {
      if (frame != null) scheduler?.cancel(frame);
      frame = null;
      last = null;
    },
  };
}
