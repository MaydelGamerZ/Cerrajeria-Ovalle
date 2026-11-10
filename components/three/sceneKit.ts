import * as THREE from "three";

/** Colores de marca usados dentro de la escena. */
export const COLORS = {
  turq: 0x06bd92,
  turqLight: 0x5df0cc,
  blue: 0x8fb8ff,
  navy: 0x10315a,
  navyDeep: 0x071627,
  amber: 0xffb347,
  red: 0xff4a3d,
  white: 0xffffff,
} as const;

/**
 * Registra todo lo que ocupa memoria de GPU para liberarlo de una sola vez.
 * Cada constructor de modelo recibe la misma instancia.
 */
export class Disposer {
  private items = new Set<{ dispose: () => void }>();

  track<T extends { dispose: () => void }>(item: T): T {
    this.items.add(item);
    return item;
  }

  dispose() {
    for (const item of this.items) item.dispose();
    this.items.clear();
  }
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** 0→1 entre t0 y t1 (lineal). */
export const span = (t: number, t0: number, t1: number) =>
  clamp01((t - t0) / (t1 - t0));

/** Envolvente: sube en `inT`, se mantiene y baja en `outT`. */
export const envelope = (
  t: number,
  start: number,
  end: number,
  fade = 0.25,
) => Math.min(span(t, start, start + fade), 1 - span(t, end - fade, end));

/** Amortiguación exponencial independiente de los FPS. */
export const damp = (
  current: number,
  target: number,
  lambda: number,
  dt: number,
) => current + (target - current) * (1 - Math.exp(-lambda * dt));

/** Interpolación suave por tramos sobre pares [x, valor]. */
export function spline(keys: [number, number][]) {
  return (x: number) => {
    if (x <= keys[0][0]) return keys[0][1];
    const last = keys[keys.length - 1];
    if (x >= last[0]) return last[1];
    let i = 0;
    while (x > keys[i + 1][0]) i++;
    const [x0, v0] = keys[i];
    const [x1, v1] = keys[i + 1];
    const prev = keys[i - 1] ?? keys[i];
    const next = keys[i + 2] ?? keys[i + 1];
    const m0 = (v1 - prev[1]) / (x1 - prev[0] || 1);
    const m1 = (next[1] - v0) / (next[0] - x0 || 1);
    const h = x1 - x0;
    const t = (x - x0) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * v0 +
      (t3 - 2 * t2 + t) * h * m0 +
      (-2 * t3 + 3 * t2) * v1 +
      (t3 - t2) * h * m1
    );
  };
}

/** Textura de grano fino para plásticos (relieve y rugosidad sutiles). */
export function grainTexture(disposer: Disposer, size = 128) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const image = ctx.createImageData(size, size);
    for (let i = 0; i < image.data.length; i += 4) {
      const v = 118 + Math.random() * 60;
      image.data[i] = v;
      image.data[i + 1] = v;
      image.data[i + 2] = v;
      image.data[i + 3] = 255;
    }
    ctx.putImageData(image, 0, 0);
  }
  const texture = disposer.track(new THREE.CanvasTexture(canvas));
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(9, 9);
  return texture;
}

/** Destello radial para luces, nodos y pulsos (mezcla aditiva). */
export function glowTexture(disposer: Disposer) {
  const size = 96;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2,
    );
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.25, "rgba(255,255,255,0.55)");
    g.addColorStop(0.6, "rgba(255,255,255,0.12)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  return disposer.track(new THREE.CanvasTexture(canvas));
}

export function glowSprite(
  disposer: Disposer,
  texture: THREE.Texture,
  color: number,
  scale: number,
) {
  const material = disposer.track(
    new THREE.SpriteMaterial({
      map: texture,
      color,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  const sprite = new THREE.Sprite(material);
  sprite.scale.setScalar(scale);
  sprite.renderOrder = 20;
  return sprite;
}

/** Contorno tipo superelipse; `n` alto = más recto, `taper` estrecha la base. */
export function superShape(
  width: number,
  height: number,
  n: number,
  taper = 0,
  segments = 72,
) {
  const points: THREE.Vector2[] = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const x = Math.sign(c) * Math.abs(c) ** (2 / n) * (width / 2);
    const y = Math.sign(s) * Math.abs(s) ** (2 / n) * (height / 2);
    const k = 1 - taper * (0.5 - y / height);
    points.push(new THREE.Vector2(x * k, y));
  }
  return new THREE.Shape(points);
}

export function roundedRect(width: number, height: number, radius: number) {
  const w = width / 2;
  const h = height / 2;
  const r = Math.min(radius, w, h);
  const shape = new THREE.Shape();
  shape.moveTo(-w + r, -h);
  shape.lineTo(w - r, -h);
  shape.quadraticCurveTo(w, -h, w, -h + r);
  shape.lineTo(w, h - r);
  shape.quadraticCurveTo(w, h, w - r, h);
  shape.lineTo(-w + r, h);
  shape.quadraticCurveTo(-w, h, -w, h - r);
  shape.lineTo(-w, -h + r);
  shape.quadraticCurveTo(-w, -h, -w + r, -h);
  return shape;
}

/** ¿Vale la pena reducir la calidad gráfica en este equipo? */
export function isModestDevice() {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 8;
  const memory = nav.deviceMemory ?? 8;
  return cores <= 4 || memory <= 4;
}

export function webglAvailable() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGL2RenderingContext && canvas.getContext("webgl2"),
    );
  } catch {
    return false;
  }
}
