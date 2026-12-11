/**
 * Açılış sahnesi (yalnız istemci, dinamik içe aktarılır): grafit laboratuvar tepsisi, seramik tabak, modellenmiş
 * yemekler, tarayıcı ışık bandı. TEK WebGL bağlamı; kare yalnız istenince çizilir (render-on-demand).
 * Kaynak: motion-kit/north-star/munchlens/assets/scene3d.js (kadranlar burada yok — uygulamada SVG).
 * Adlandırılmış içe aktarma: paketleyici kullanılmayan three parçalarını atar.
 */
import {
  ACESFilmicToneMapping, AdditiveBlending, BoxGeometry, CanvasTexture, CircleGeometry, Color, CylinderGeometry,
  DirectionalLight, Euler, ExtrudeGeometry, Group, HemisphereLight, InstancedMesh, LatheGeometry, MathUtils, Matrix4,
  Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PCFSoftShadowMap, PerspectiveCamera,
  PlaneGeometry, PMREMGenerator, PointLight, Quaternion, RepeatWrapping, RingGeometry, SRGBColorSpace, Scene, Shape,
  ShadowMaterial, SphereGeometry, TorusGeometry, Vector2, Vector3, WebGLRenderer, type Material,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type FoodKey = "salad" | "bulgur" | "chicken" | "cacik";

const ACCENT = "#E0512B";
const GRAPHITE = "#2A2E34";

function rng(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function roundedBox(w: number, h: number, d: number, r: number, seg = 3) {
  const g = new BoxGeometry(w, h, d, seg * 2, seg * 2, seg * 2);
  const p = g.attributes.position, v = new Vector3(), inner = new Vector3();
  const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    inner.set(MathUtils.clamp(v.x, -hx, hx), MathUtils.clamp(v.y, -hy, hy), MathUtils.clamp(v.z, -hz, hz));
    v.sub(inner);
    if (v.lengthSq() > 1e-9) v.setLength(r);
    v.add(inner);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, srgb = true) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!, w, h);
  const t = new CanvasTexture(c);
  if (srgb) t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export type TrayWorld = {
  /** Kanvas boyutunu öğeye eşitle ve bir kare çiz. */
  render: () => void;
  setScan: (s: number, v: number) => void;
  setFood: (key: FoodKey, lift: number, ring: number) => void;
  /** Yemek tepesinin ekran konumu (kanvas px). */
  project: (key: FoodKey) => [number, number];
  /** Tarayıcı ışığının x'i ile karşılaştırılacak yemek x'i (dünya). */
  foodX: (key: FoodKey) => number;
  setTilt: (yaw: number, pitch: number) => void;
  dispose: () => void;
};

/** WebGL yoksa null. */
export function createTrayWorld(canvas: HTMLCanvasElement, opts: { label?: string } = {}): TrayWorld | null {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  if (!renderer.getContext()) return null;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);

  const pmrem = new PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const scene = new Scene();
  scene.environment = env;
  scene.environmentIntensity = 0.55;
  scene.add(new HemisphereLight(0xffffff, 0xd8d2c8, 0.55));
  const key = new DirectionalLight(0xfff6ea, 2.1);
  key.position.set(-3.2, 7.5, 3.6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 5;
  Object.assign(key.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -4.5, near: 1, far: 20 });
  scene.add(key);
  const rim = new DirectionalLight(0xdfe7ff, 0.6);
  rim.position.set(4, 3, -5);
  scene.add(rim);

  // zemin yalnız gölge alır (sayfa rengi görünür)
  const ground = new Mesh(new PlaneGeometry(30, 30), new ShadowMaterial({ opacity: 0.16 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const contact = new Mesh(new PlaneGeometry(7.4, 5.6), new MeshBasicMaterial({
    transparent: true, depthWrite: false, opacity: 0.55,
    map: canvasTex(256, 256, (g, w, h) => {
      const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      gr.addColorStop(0, "rgba(20,22,26,.55)"); gr.addColorStop(0.55, "rgba(20,22,26,.22)"); gr.addColorStop(1, "rgba(20,22,26,0)");
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }),
  }));
  contact.rotation.x = -Math.PI / 2; contact.position.y = 0.002; scene.add(contact);

  // grafit tepsi
  const W = 5.3, D = 3.7, R = 0.28;
  const sh = new Shape();
  sh.moveTo(-W / 2 + R, -D / 2); sh.lineTo(W / 2 - R, -D / 2); sh.quadraticCurveTo(W / 2, -D / 2, W / 2, -D / 2 + R);
  sh.lineTo(W / 2, D / 2 - R); sh.quadraticCurveTo(W / 2, D / 2, W / 2 - R, D / 2); sh.lineTo(-W / 2 + R, D / 2);
  sh.quadraticCurveTo(-W / 2, D / 2, -W / 2, D / 2 - R); sh.lineTo(-W / 2, -D / 2 + R); sh.quadraticCurveTo(-W / 2, -D / 2, -W / 2 + R, -D / 2);
  const trayG = new ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.035, bevelSegments: 5, curveSegments: 24 });
  trayG.rotateX(-Math.PI / 2); trayG.translate(0, 0.035, 0);
  const tray = new Mesh(trayG, new MeshStandardMaterial({ color: GRAPHITE, roughness: 0.55, metalness: 0.15 }));
  tray.castShadow = true; tray.receiveShadow = true; scene.add(tray);
  const TOP = 0.15;
  const rule = new Mesh(new PlaneGeometry(4.6, 0.16), new MeshBasicMaterial({
    transparent: true, depthWrite: false,
    map: canvasTex(1024, 36, (g, w, h) => {
      g.strokeStyle = "rgba(230,226,218,.55)"; g.lineWidth = 2;
      for (let i = 0; i <= 92; i++) {
        const x = 6 + (i / 92) * (w - 12), l = i % 10 === 0 ? h * 0.9 : i % 5 === 0 ? h * 0.6 : h * 0.35;
        g.beginPath(); g.moveTo(x, 0); g.lineTo(x, l); g.stroke();
      }
    }),
  }));
  rule.rotation.x = -Math.PI / 2; rule.position.set(0, TOP + 0.001, D / 2 - 0.16); scene.add(rule);

  // seramik tabak
  const ceramic = new MeshPhysicalMaterial({ color: 0xf6f4ef, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.18 });
  const plateP = [[1.0, 0.012], [1.02, 0.012], [1.12, 0.024], [1.22, 0.06], [1.4, 0.118], [1.5, 0.138], [1.53, 0.128], [1.5, 0.108], [1.38, 0.088], [1.18, 0.03], [1.0, 0]].map(([x, y]) => new Vector2(x, y));
  const plate = new Mesh(new LatheGeometry(plateP, 128), ceramic);
  const PC = new Vector3(-0.62, TOP, 0.04);
  plate.position.copy(PC); plate.castShadow = true; plate.receiveShadow = true; scene.add(plate);
  const floor = new Mesh(new CircleGeometry(1.0, 128), ceramic);
  floor.rotation.x = -Math.PI / 2; floor.position.set(PC.x, PC.y + 0.012, PC.z); floor.receiveShadow = true; scene.add(floor);
  const FOOD_Y = TOP + 0.014;

  type Food = { g: Group; base: Vector3; h: number; ring: Mesh<RingGeometry, MeshBasicMaterial>; tick: Group };
  const foods = {} as Record<FoodKey, Food>;
  function food(k: FoodKey, pos: Vector3, h: number, ringR: number) {
    const g = new Group(); g.position.copy(pos); scene.add(g);
    const ring = new Mesh(new RingGeometry(ringR - 0.018, ringR, 96), new MeshBasicMaterial({ color: ACCENT, transparent: true, opacity: 0, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(pos.x, pos.y + 0.006, pos.z); scene.add(ring);
    const tick = new Group();
    for (let i = 0; i < 4; i++) {
      const m = new Mesh(new PlaneGeometry(0.016, 0.12), ring.material);
      m.rotation.x = -Math.PI / 2;
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      m.position.set(Math.cos(a) * (ringR + 0.09), 0, Math.sin(a) * (ringR + 0.09));
      m.rotation.z = -a + Math.PI / 2;
      tick.add(m);
    }
    tick.position.copy(ring.position); scene.add(tick);
    foods[k] = { g, base: pos.clone(), h, ring, tick };
    return g;
  }
  const cast = <T extends Mesh>(m: T) => { m.castShadow = true; m.receiveShadow = true; return m; };
  const R1 = rng(5);

  // 03 ızgara tavuk
  {
    const g = food("chicken", new Vector3(PC.x + 0.52, FOOD_Y, PC.z - 0.38), 0.16, 0.6);
    const sear = canvasTex(256, 256, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, "#DDB078"); gr.addColorStop(1, "#C68F52"); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.strokeStyle = "rgba(78,42,20,.78)"; c.lineWidth = 15; c.lineCap = "round";
      for (let i = -2; i < 7; i++) { c.beginPath(); c.moveTo(-20, i * 52); c.lineTo(w + 20, i * 52 + 70); c.stroke(); }
      const r = rng(77);
      c.fillStyle = "rgba(255,240,215,.08)"; for (let i = 0; i < 400; i++) c.fillRect(r() * w, r() * h, 2, 2);
    });
    sear.wrapS = sear.wrapT = RepeatWrapping;
    const meat = new MeshStandardMaterial({ map: sear, roughness: 0.62 });
    const side = new MeshStandardMaterial({ color: 0xefe0c8, roughness: 0.8 });
    for (let i = 0; i < 4; i++) {
      const geo = roundedBox(0.3, 0.11, 0.82, 0.045, 2);
      const m = cast(new Mesh(geo, [side, side, meat, side, side, side]));
      const uv = geo.attributes.uv;
      for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * 0.6 + i * 0.13, uv.getY(k) * 1.4);
      m.position.set(-0.36 + i * 0.24, 0.055 + i * 0.012, i * 0.05);
      m.rotation.set(0, -0.55, -0.08 + i * 0.025);
      g.add(m);
    }
    const leafMat = new MeshStandardMaterial({ color: 0x47703a, roughness: 0.7 });
    for (let i = 0; i < 7; i++) {
      const leaf = cast(new Mesh(new SphereGeometry(0.04, 8, 6), leafMat));
      leaf.scale.set(1, 0.25, 1.8); leaf.position.set(-0.4 + R1() * 0.8, 0.14 + R1() * 0.04, -0.3 + R1() * 0.6); leaf.rotation.y = R1() * 6; g.add(leaf);
    }
  }

  // 02 bulgur pilavı
  {
    const g = food("bulgur", new Vector3(PC.x - 0.28, FOOD_Y, PC.z + 0.56), 0.2, 0.66);
    const mg = new SphereGeometry(0.56, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2);
    const p = mg.attributes.position, v = new Vector3(), Rr = rng(9);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = 1 + (Rr() - 0.5) * 0.05; p.setXYZ(i, v.x * n, v.y * 0.42 * n, v.z * n * 0.86); }
    mg.computeVertexNormals();
    g.add(cast(new Mesh(mg, new MeshStandardMaterial({ color: 0xc59e64, roughness: 0.95 }))));
    const grains = new InstancedMesh(new SphereGeometry(0.022, 6, 4), new MeshStandardMaterial({ roughness: 0.85 }), 520);
    const parsley = new InstancedMesh(new SphereGeometry(0.03, 6, 4), new MeshStandardMaterial({ color: 0x3e6a33, roughness: 0.7 }), 46);
    const M = new Matrix4(), q = new Quaternion(), s = new Vector3(), pos = new Vector3(), col = new Color();
    const onMound = (u: number, vv: number) => {
      const th = u * Math.PI * 2, ph = Math.acos(1 - vv * 0.98);
      return new Vector3(Math.sin(ph) * Math.cos(th) * 0.56, Math.cos(ph) * 0.56 * 0.42 + 0.008, Math.sin(ph) * Math.sin(th) * 0.56 * 0.86);
    };
    for (let i = 0; i < 520; i++) {
      pos.copy(onMound(Rr(), Rr())); q.setFromEuler(new Euler(Rr() * 3, Rr() * 3, Rr() * 3)); s.set(1.7, 0.8, 1);
      M.compose(pos, q, s); grains.setMatrixAt(i, M);
      col.set(0xc9a46c).offsetHSL((Rr() - 0.5) * 0.03, 0, (Rr() - 0.5) * 0.12); grains.setColorAt(i, col);
    }
    for (let i = 0; i < 46; i++) {
      pos.copy(onMound(Rr(), Rr() * 0.9)); pos.y += 0.01; q.setFromEuler(new Euler(0, Rr() * 6, 0)); s.set(1.3, 0.3, 0.8);
      M.compose(pos, q, s); parsley.setMatrixAt(i, M);
    }
    grains.castShadow = true; grains.receiveShadow = true; g.add(grains, parsley);
  }

  // 01 çoban salatası
  {
    const g = food("salad", new Vector3(PC.x - 0.5, FOOD_Y, PC.z - 0.42), 0.18, 0.56);
    const Rr = rng(21);
    const tom = new MeshPhysicalMaterial({ color: 0xd23c26, roughness: 0.3, clearcoat: 0.5 });
    const tomIn = new MeshStandardMaterial({ color: 0xe86b4e, roughness: 0.5 });
    for (let i = 0; i < 15; i++) {
      const m = cast(new Mesh(roundedBox(0.15, 0.13, 0.15, 0.035, 2), i % 3 ? tom : tomIn));
      const a = Rr() * 6.28, d = Math.sqrt(Rr()) * 0.42;
      m.position.set(Math.cos(a) * d, 0.065 + Rr() * 0.05, Math.sin(a) * d * 0.9); m.rotation.set(Rr() * 0.6, Rr() * 3, Rr() * 0.6); g.add(m);
    }
    const rind = new MeshStandardMaterial({ color: 0x3c6a2c, roughness: 0.5 }), flesh = new MeshStandardMaterial({ color: 0xd9e6b8, roughness: 0.7 });
    for (let i = 0; i < 9; i++) {
      const m = cast(new Mesh(new CylinderGeometry(0.12, 0.12, 0.045, 24, 1, false, 0, Math.PI), [rind, flesh, flesh]));
      const a = Rr() * 6.28, d = Math.sqrt(Rr()) * 0.4;
      m.position.set(Math.cos(a) * d, 0.1 + Rr() * 0.05, Math.sin(a) * d * 0.9); m.rotation.set(Math.PI / 2 + (Rr() - 0.5) * 0.6, 0, Rr() * 6); g.add(m);
    }
    const onion = new MeshStandardMaterial({ color: 0xe6d7ea, roughness: 0.45 });
    for (let i = 0; i < 5; i++) {
      const m = cast(new Mesh(new TorusGeometry(0.1 + Rr() * 0.04, 0.011, 8, 40), onion));
      const a = Rr() * 6.28, d = Math.sqrt(Rr()) * 0.36;
      m.position.set(Math.cos(a) * d, 0.15, Math.sin(a) * d); m.rotation.set(Math.PI / 2 + (Rr() - 0.5) * 0.4, 0, 0); m.scale.set(1, 0.8, 1); g.add(m);
    }
    const parsleyM = new MeshStandardMaterial({ color: 0x3e6a33, roughness: 0.7 });
    for (let i = 0; i < 18; i++) {
      const m = new Mesh(new SphereGeometry(0.026, 6, 4), parsleyM);
      const a = Rr() * 6.28, d = Math.sqrt(Rr()) * 0.42;
      m.position.set(Math.cos(a) * d, 0.17 + Rr() * 0.03, Math.sin(a) * d); m.scale.set(1.3, 0.3, 0.8); g.add(m);
    }
  }

  // 04 cacık
  {
    const g = food("cacik", new Vector3(1.6, TOP, 0.62), 0.4, 0.78);
    const glaze = new MeshPhysicalMaterial({ color: 0x2c3540, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 });
    const bowlP = [[0, 0], [0.36, 0], [0.42, 0.02], [0.52, 0.12], [0.6, 0.3], [0.62, 0.38], [0.595, 0.385], [0.57, 0.3], [0.49, 0.13], [0.38, 0.05], [0, 0.045]].map(([x, y]) => new Vector2(x, y));
    g.add(cast(new Mesh(new LatheGeometry(bowlP, 96), glaze)));
    const yog = new Mesh(new CircleGeometry(0.565, 64), new MeshStandardMaterial({ color: 0xf2efe7, roughness: 0.55 }));
    yog.rotation.x = -Math.PI / 2; yog.position.y = 0.3; yog.receiveShadow = true; g.add(yog);
    const Rr = rng(33), dill = new MeshStandardMaterial({ color: 0x4e7a3c, roughness: 0.7 }), cuc = new MeshStandardMaterial({ color: 0xbfd39a, roughness: 0.6 });
    for (let i = 0; i < 40; i++) {
      const m = new Mesh(new CylinderGeometry(0.006, 0.006, 0.08 + Rr() * 0.06, 4), dill);
      const a = Rr() * 6.28, d = Math.sqrt(Rr()) * 0.46;
      m.position.set(Math.cos(a) * d, 0.305, Math.sin(a) * d); m.rotation.set(Math.PI / 2, 0, Rr() * 6); g.add(m);
    }
    for (let i = 0; i < 9; i++) {
      const m = new Mesh(roundedBox(0.06, 0.03, 0.06, 0.012, 1), cuc);
      const a = Rr() * 6.28, d = Math.sqrt(Rr()) * 0.4;
      m.position.set(Math.cos(a) * d, 0.31, Math.sin(a) * d); m.rotation.y = Rr() * 3; g.add(m);
    }
    const oil = new Mesh(new CircleGeometry(0.09, 24), new MeshPhysicalMaterial({ color: 0xd9b44a, roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.6 }));
    oil.rotation.x = -Math.PI / 2; oil.position.set(0.08, 0.302, -0.05); g.add(oil);
  }

  // numune kartı
  {
    const label = opts.label ?? "Levha IV";
    const tex = canvasTex(512, 300, (c, w) => {
      c.fillStyle = "#F7F5F0"; c.fillRect(0, 0, w, 300);
      c.fillStyle = "#15181D"; c.font = "600 34px monospace"; c.fillText("No. 0412", 34, 70);
      c.fillStyle = ACCENT; c.fillRect(w - 64, 40, 30, 30);
      c.fillStyle = "#6E737B"; c.font = "500 22px monospace"; c.fillText("13:12 · 4", 34, 122);
      c.strokeStyle = "#15181D"; c.lineWidth = 2; c.beginPath(); c.moveTo(34, 196); c.lineTo(w - 34, 196); c.stroke();
      c.fillStyle = "#15181D"; c.font = "italic 400 34px Georgia, serif"; c.fillText(label, 34, 250);
    });
    const mats: Material[] = Array.from({ length: 6 }, (_, i) => i === 2 ? new MeshStandardMaterial({ map: tex, roughness: 0.9 }) : new MeshStandardMaterial({ color: 0xedeae3, roughness: 0.9 }));
    const card = cast(new Mesh(roundedBox(0.92, 0.012, 0.54, 0.006, 1), mats));
    card.position.set(1.62, TOP + 0.008, -0.98); card.rotation.y = 0.06; scene.add(card);
  }

  // tarayıcı: ışık bandı + perde + hareketli nokta ışık
  const band = new Mesh(new PlaneGeometry(0.9, 4.1), new MeshBasicMaterial({
    transparent: true, blending: AdditiveBlending, depthWrite: false, depthTest: false, opacity: 0,
    map: canvasTex(256, 8, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, w, 0);
      gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.42, "rgba(255,244,230,.22)"); gr.addColorStop(0.5, "rgba(255,255,255,1)"); gr.addColorStop(0.58, "rgba(255,244,230,.22)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = gr; c.fillRect(0, 0, w, h);
    }),
  }));
  band.rotation.x = -Math.PI / 2; band.position.y = 0.42; band.renderOrder = 10; scene.add(band);
  const sheet = new Mesh(new PlaneGeometry(4.1, 1.3), new MeshBasicMaterial({
    transparent: true, blending: AdditiveBlending, depthWrite: false, opacity: 0,
    map: canvasTex(8, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(255,250,240,0)"); gr.addColorStop(1, "rgba(255,250,240,.5)"); c.fillStyle = gr; c.fillRect(0, 0, w, h); }),
  }));
  sheet.rotation.y = Math.PI / 2; sheet.position.y = 0.8; sheet.renderOrder = 11; scene.add(sheet);
  const scanLight = new PointLight(0xfff4e6, 0, 2.6, 1.6);
  scanLight.position.y = 0.9; scene.add(scanLight);

  // kamera: tepsi her en-boyda kadrajda; yaw/pitch imleç paralaksı
  const cam = new PerspectiveCamera(24, 1, 0.5, 60);
  const target = new Vector3(0.1, 0.1, 0.12);
  let yaw = 0, pitch = 0, lastKey = "";
  function fit(w: number, h: number) {
    const a = w / h, k = `${a.toFixed(4)}|${yaw.toFixed(4)}|${pitch.toFixed(4)}`;
    if (k === lastKey) return;
    lastKey = k;
    cam.aspect = a;
    const vf = MathUtils.degToRad(cam.fov), hf = 2 * Math.atan(Math.tan(vf / 2) * a);
    const narrow = w < 560, e = narrow ? 0.9 : 1.12, needW = 3.05 * e, needH = 2.25 * e;
    const d = Math.max(needW / Math.tan(hf / 2), needH / Math.tan(vf / 2));
    const p = 0.86 + pitch;
    cam.position.set(target.x + Math.sin(p) * Math.sin(yaw) * d, target.y + Math.cos(p) * d, target.z + Math.sin(p) * Math.cos(yaw) * d);
    cam.lookAt(target);
    cam.updateProjectionMatrix();
  }
  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (w < 2 || h < 2) return false;
    const pr = renderer.getPixelRatio();
    if (canvas.width !== Math.floor(w * pr) || canvas.height !== Math.floor(h * pr)) renderer.setSize(w, h, false);
    fit(w, h);
    return true;
  }
  const tmp = new Vector3();

  return {
    render() { if (size()) renderer.render(scene, cam); },
    setScan(s, v) {
      const x = -3.0 + s * 6.2;
      band.position.x = x; sheet.position.x = x; scanLight.position.x = x;
      band.material.opacity = 0.75 * v; sheet.material.opacity = 0.55 * v; scanLight.intensity = 2.2 * v;
    },
    setFood(k, lift, ring) {
      const f = foods[k];
      f.g.position.y = f.base.y + lift * 0.3;
      f.g.rotation.x = -0.05 * lift; f.g.rotation.z = 0.03 * lift;
      f.ring.material.opacity = Math.max(0, Math.min(1, ring)) * 0.95;
      const s = 0.86 + 0.14 * ring;
      f.ring.scale.set(s, s, s); f.tick.scale.set(s, s, s);
    },
    project(k) {
      const f = foods[k];
      size();
      tmp.set(f.g.position.x, f.g.position.y + f.h, f.g.position.z).project(cam);
      return [(tmp.x * 0.5 + 0.5) * canvas.clientWidth, (-tmp.y * 0.5 + 0.5) * canvas.clientHeight];
    },
    foodX: (k) => foods[k].base.x,
    setTilt(y, p) { yaw = y; pitch = p; },
    dispose() {
      scene.traverse((o) => {
        const m = o as Mesh;
        m.geometry?.dispose();
        const mat = m.material as Material | Material[] | undefined;
        for (const x of Array.isArray(mat) ? mat : mat ? [mat] : []) {
          (x as MeshStandardMaterial).map?.dispose();
          x.dispose();
        }
      });
      env.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
