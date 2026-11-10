import * as THREE from "three";
import {
  COLORS,
  type Disposer,
  clamp01,
  damp,
  glowSprite,
  smoothstep,
  spline,
} from "./sceneKit";

/**
 * Automóvil genérico (sin marca) construido en código.
 *
 * La carrocería es una superficie continua generada por secciones a lo largo
 * del vehículo, con pasos de rueda, cristales, puerta del conductor y tapa de
 * cajuela articuladas. Debajo vive una capa técnica —antena, receptor, BCM,
 * actuadores, inmovilizador, ECU— que se revela cuando la carrocería se
 * vuelve translúcida ("rayos X"). Es una representación conceptual: la
 * ubicación real de cada módulo cambia según el fabricante.
 */

export type NodeId =
  | "antenna"
  | "receiver"
  | "bcm"
  | "actDF"
  | "actDR"
  | "actPF"
  | "actPR"
  | "latch"
  | "ecu"
  | "engine"
  | "immo"
  | "start"
  | "cluster"
  | "lfDoor"
  | "lfCabin";

export type WireId =
  | "antRx"
  | "rxBcm"
  | "bcmActDF"
  | "bcmActDR"
  | "bcmActPF"
  | "bcmActPR"
  | "bcmLatch"
  | "bcmHead"
  | "bcmTail"
  | "bcmEcu"
  | "lfBcm"
  | "startImmo"
  | "immoEcu"
  | "ecuEngine";

export type VehicleTargets = {
  xray: number;
  door: number;
  trunk: number;
  /** 0 = seguros cerrados, 1 = abiertos. */
  unlocked: number;
  head: number;
  tail: number;
  engine: number;
  /** 0–1: anillo de verificación visible; `shieldOk` lo cierra y cambia color. */
  shield: number;
  shieldOk: number;
  handle: number;
  nodes: Record<NodeId, number>;
  wires: Record<WireId, number>;
};

export type Vehicle = {
  group: THREE.Group;
  targets: VehicleTargets;
  anchors: Record<string, THREE.Object3D>;
  curves: Record<WireId, THREE.Curve<THREE.Vector3>>;
  /** Radio aproximado para encuadrar la cámara. */
  length: number;
  update: (dt: number, time: number, camera: THREE.Camera) => void;
};

type Kit = { disposer: Disposer; glow: THREE.Texture; detail: "high" | "low" };

const LENGTH = 4.4;
const HALF = LENGTH / 2;
const SEGMENTS = [3, 3, 6, 6, 6, 6];
const HALF_RING = SEGMENTS.reduce((a, b) => a + b, 0);
const J_ROCKER = 6;
const J_MID = 12;
const J_BELT = 18;
const J_ROOF = 24;
const RING = HALF_RING * 2 + 1;
const WHEEL_R = 0.335;
const WHEEL_X = [1.36, -1.34];
const ARCH_R = 0.415;
const DRIVER = -1;

const halfWidth = spline([
  [-2.2, 0.62],
  [-2.0, 0.8],
  [-1.5, 0.88],
  [-0.5, 0.9],
  [0.8, 0.9],
  [1.6, 0.86],
  [2.0, 0.78],
  [2.2, 0.58],
]);
const bottom = spline([
  [-2.2, 0.42],
  [-2.0, 0.3],
  [-1.6, 0.22],
  [1.6, 0.22],
  [2.0, 0.28],
  [2.2, 0.4],
]);
const belt = spline([
  [-2.2, 0.78],
  [-2.0, 0.9],
  [-1.4, 0.93],
  [-0.3, 0.9],
  [0.8, 0.86],
  [1.5, 0.78],
  [2.0, 0.68],
  [2.2, 0.58],
]);
const roof = spline([
  [-2.2, 0.8],
  [-2.0, 0.94],
  [-1.55, 0.99],
  [-1.05, 1.22],
  [-0.55, 1.36],
  [0.0, 1.4],
  [0.45, 1.36],
  [0.95, 1.1],
  [1.2, 0.94],
  [1.5, 0.85],
  [2.0, 0.74],
  [2.2, 0.62],
]);

type P2 = [number, number];

const catmull = (p0: number, p1: number, p2: number, p3: number, t: number) =>
  0.5 *
  (2 * p1 +
    (-p0 + p2) * t +
    (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t +
    (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);

/** Media sección (z ≥ 0) de abajo-centro a techo-centro, como [z, y]. */
function halfSection(x: number): P2[] {
  const w = halfWidth(x);
  const yb = bottom(x);
  const hb = belt(x);
  const hr = Math.max(roof(x), hb + 0.04);
  const cabin = clamp01((hr - hb - 0.06) / 0.3);
  const wr = w * 0.82 + (0.6 - w * 0.82) * cabin;
  const control: P2[] = [
    [0, yb],
    [w * 0.72, yb],
    [w * 0.98, yb + 0.1],
    [w, yb + (hb - yb) * 0.45],
    [w * 0.965, hb],
    [wr, hb + (hr - hb) * 0.86],
    [0, hr],
  ];
  const at = (k: number): P2 => {
    if (k < 0) return [-control[1][0], control[1][1]];
    if (k > 6) return [-control[5][0], control[5][1]];
    return control[k];
  };
  const points: P2[] = [];
  for (let k = 0; k < 6; k++) {
    for (let s = 0; s < SEGMENTS[k]; s++) {
      const t = s / SEGMENTS[k];
      points.push([
        catmull(at(k - 1)[0], at(k)[0], at(k + 1)[0], at(k + 2)[0], t),
        catmull(at(k - 1)[1], at(k)[1], at(k + 1)[1], at(k + 2)[1], t),
      ]);
    }
  }
  points.push(control[6]);

  // Pasos de rueda: se hunde el costado dentro del arco.
  for (let j = 2; j <= J_BELT; j++) {
    const [z, y] = points[j];
    for (const wx of WHEEL_X) {
      const d = Math.hypot(x - wx, y - WHEEL_R);
      const inset = smoothstep(ARCH_R, ARCH_R - 0.07, d) * 0.27;
      if (inset > 0) points[j] = [Math.min(z, w - inset), y];
    }
  }

  // Redondeo de nariz y cola.
  const e = clamp01((Math.abs(x) - (HALF - 0.17)) / 0.17);
  if (e > 0) {
    const s = Math.sqrt(Math.max(0, 1 - e * e));
    const yc = (yb + hb) / 2;
    for (let j = 0; j < points.length; j++) {
      points[j] = [points[j][0] * s, yc + (points[j][1] - yc) * s];
    }
  }
  return points;
}

type Zone =
  | "body"
  | "glass"
  | "head"
  | "tail"
  | "trim"
  | "door"
  | "doorGlass"
  | "trunk";

function classify(x: number, j: number, side: number): Zone {
  const cabin = roof(x) - belt(x) > 0.16;
  if (x > -2.03 && x < -1.5 && j > J_BELT) return "trunk";
  const window = cabin && j > J_BELT && j < J_ROOF - 2;
  if (side === DRIVER && x > -0.08 && x < 0.9 && j > J_ROCKER) {
    if (window && x < 0.8) return "doorGlass";
    if (j < J_ROOF - 2) return "door";
  }
  if (window && x > -1.2 && x < 0.8 && !(x > -0.14 && x < -0.05)) {
    return "glass";
  }
  if (j >= J_ROOF && ((x > 0.5 && x < 1.14) || (x > -1.48 && x < -0.62))) {
    return "glass";
  }
  if (x > 1.84 && x < 2.11 && j >= J_MID + 3 && j <= J_BELT) return "head";
  if (x < -1.97 && x > -2.14 && j >= J_MID + 4 && j <= J_BELT + 1) {
    return "tail";
  }
  if (x > 2.02 && j > 3 && j <= J_MID + 1) return "trim";
  if (x < -2.06 && j > 3 && j <= J_MID) return "trim";
  return "body";
}

function buildWheel(
  disposer: Disposer,
  tire: THREE.Material,
  alloy: THREE.Material,
  dark: THREE.Material,
) {
  const wheel = new THREE.Group();
  const width = 0.24;
  const profile: THREE.Vector2[] = [];
  const inner = WHEEL_R * 0.66;
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * Math.PI;
    profile.push(
      new THREE.Vector2(
        WHEEL_R - 0.045 + Math.sin(a) * 0.045,
        -Math.cos(a) * (width / 2),
      ),
    );
  }
  profile.unshift(new THREE.Vector2(inner, -width / 2));
  profile.push(new THREE.Vector2(inner, width / 2));
  const tireMesh = new THREE.Mesh(
    disposer.track(new THREE.LatheGeometry(profile, 36)),
    tire,
  );
  tireMesh.rotation.x = Math.PI / 2;
  tireMesh.castShadow = true;
  wheel.add(tireMesh);

  const barrel = new THREE.Mesh(
    disposer.track(
      new THREE.CylinderGeometry(inner, inner, width * 0.86, 32, 1, true),
    ),
    dark,
  );
  barrel.rotation.x = Math.PI / 2;
  wheel.add(barrel);

  const spokeGeometry = disposer.track(
    new THREE.BoxGeometry(inner * 0.98, 0.05, 0.03),
  );
  const hubGeometry = disposer.track(
    new THREE.CylinderGeometry(0.055, 0.07, 0.05, 20),
  );
  const rimGeometry = disposer.track(
    new THREE.TorusGeometry(inner, 0.018, 8, 40),
  );
  for (const face of [-1, 1]) {
    const z = face * (width / 2 - 0.03);
    for (let s = 0; s < 5; s++) {
      const spoke = new THREE.Mesh(spokeGeometry, alloy);
      const a = (s / 5) * Math.PI * 2;
      spoke.position.set(
        (Math.cos(a) * inner) / 2,
        (Math.sin(a) * inner) / 2,
        z,
      );
      spoke.rotation.z = a;
      wheel.add(spoke);
    }
    const hub = new THREE.Mesh(hubGeometry, alloy);
    hub.rotation.x = (face * Math.PI) / 2;
    hub.position.z = z;
    wheel.add(hub);
    const rim = new THREE.Mesh(rimGeometry, alloy);
    rim.position.z = face * (width / 2 - 0.012);
    wheel.add(rim);
  }
  return wheel;
}

export function createVehicle(kit: Kit): Vehicle {
  const { disposer, glow, detail } = kit;
  const NX = detail === "high" ? 150 : 96;
  const group = new THREE.Group();

  // ---------- Superficie de la carrocería ----------
  const positions = new Float32Array((NX + 1) * RING * 3);
  const xs: number[] = [];
  for (let i = 0; i <= NX; i++) {
    const x = -HALF + (i / NX) * LENGTH;
    xs.push(x);
    const half = halfSection(x);
    for (let c = 0; c < RING; c++) {
      const j = c <= HALF_RING ? c : HALF_RING * 2 - c;
      const side = c <= HALF_RING ? 1 : -1;
      const o = (i * RING + c) * 3;
      positions[o] = x;
      positions[o + 1] = half[j][1];
      positions[o + 2] = half[j][0] * side;
    }
  }

  const zones: Record<Zone, number[]> = {
    body: [],
    glass: [],
    head: [],
    tail: [],
    trim: [],
    door: [],
    doorGlass: [],
    trunk: [],
  };
  const all: number[] = [];
  for (let i = 0; i < NX; i++) {
    const x = (xs[i] + xs[i + 1]) / 2;
    for (let c = 0; c < RING - 1; c++) {
      const side = c < HALF_RING ? 1 : -1;
      const j = c < HALF_RING ? c : HALF_RING * 2 - c - 1;
      const a = i * RING + c;
      const b = (i + 1) * RING + c;
      const quad = [a, b, a + 1, b, b + 1, a + 1];
      all.push(...quad);
      zones[classify(x, j, side)].push(...quad);
    }
  }

  const full = disposer.track(new THREE.BufferGeometry());
  full.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  full.setIndex(all);
  full.computeVertexNormals();
  const normals = full.getAttribute("normal").array as Float32Array;

  /** Copia un subconjunto de caras a su propia geometría (relativa a un pivote). */
  const patch = (index: number[], pivot = new THREE.Vector3()) => {
    const map = new Map<number, number>();
    const pos: number[] = [];
    const nor: number[] = [];
    const idx: number[] = [];
    for (const v of index) {
      let n = map.get(v);
      if (n === undefined) {
        n = map.size;
        map.set(v, n);
        pos.push(
          positions[v * 3] - pivot.x,
          positions[v * 3 + 1] - pivot.y,
          positions[v * 3 + 2] - pivot.z,
        );
        nor.push(normals[v * 3], normals[v * 3 + 1], normals[v * 3 + 2]);
      }
      idx.push(n);
    }
    const geometry = disposer.track(new THREE.BufferGeometry());
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geometry.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    geometry.setIndex(idx);
    return geometry;
  };

  // ---------- Materiales ----------
  const paint = disposer.track(
    new THREE.MeshPhysicalMaterial({
      color: 0xc3ccd4,
      metalness: 0.72,
      roughness: 0.3,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
      side: THREE.DoubleSide,
    }),
  );
  const glass = disposer.track(
    new THREE.MeshPhysicalMaterial({
      color: 0x0a141c,
      metalness: 0.4,
      roughness: 0.06,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
    }),
  );
  const headMaterial = disposer.track(
    new THREE.MeshStandardMaterial({
      color: 0xe9f2f7,
      emissive: 0xf4fbff,
      emissiveIntensity: 0.12,
      roughness: 0.2,
      transparent: true,
    }),
  );
  const tailMaterial = disposer.track(
    new THREE.MeshStandardMaterial({
      color: 0x6e0f0c,
      emissive: COLORS.red,
      emissiveIntensity: 0.14,
      roughness: 0.25,
      transparent: true,
    }),
  );
  const trim = disposer.track(
    new THREE.MeshStandardMaterial({
      color: 0x0b0e11,
      roughness: 0.7,
      metalness: 0.2,
      transparent: true,
    }),
  );
  const cabinMaterial = disposer.track(
    new THREE.MeshStandardMaterial({
      color: 0x10151a,
      roughness: 0.9,
      side: THREE.BackSide,
      transparent: true,
    }),
  );
  const interior = disposer.track(
    new THREE.MeshStandardMaterial({
      color: 0x1b222a,
      roughness: 0.85,
      transparent: true,
    }),
  );
  const rim = disposer.track(
    new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(COLORS.turq) },
        uOpacity: { value: 0 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vView;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vView = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec3 vNormal;
        varying vec3 vView;
        void main() {
          float f = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), 2.4);
          gl_FragColor = vec4(uColor, f * uOpacity);
        }`,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    }),
  );
  const fadeable = [paint, glass, headMaterial, tailMaterial, trim];

  const shell = new THREE.Group();
  group.add(shell);
  const addZone = (
    index: number[],
    material: THREE.Material,
    parent: THREE.Object3D = shell,
    pivot?: THREE.Vector3,
  ) => {
    const geometry = patch(index, pivot);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = material === paint;
    parent.add(mesh);
    const ghost = new THREE.Mesh(geometry, rim);
    ghost.renderOrder = 6;
    parent.add(ghost);
    return mesh;
  };
  addZone(zones.body, paint);
  addZone(zones.glass, glass).renderOrder = 4;
  addZone(zones.head, headMaterial);
  addZone(zones.tail, tailMaterial);
  addZone(zones.trim, trim);

  const tub = new THREE.Mesh(full, cabinMaterial);
  tub.scale.setScalar(0.975);
  tub.position.y = 0.02;
  shell.add(tub);

  // Puerta del conductor (bisagra al frente) y tapa de cajuela.
  const doorPivot = new THREE.Vector3(0.9, 0, DRIVER * (halfWidth(0.9) - 0.02));
  const door = new THREE.Group();
  door.position.copy(doorPivot);
  shell.add(door);
  addZone(zones.door, paint, door, doorPivot);
  addZone(zones.doorGlass, glass, door, doorPivot).renderOrder = 4;

  const trunkPivot = new THREE.Vector3(-1.5, belt(-1.5) + 0.05, 0);
  const trunk = new THREE.Group();
  trunk.position.copy(trunkPivot);
  shell.add(trunk);
  addZone(zones.trunk, paint, trunk, trunkPivot);

  // ---------- Detalles exteriores ----------
  const chrome = disposer.track(
    new THREE.MeshStandardMaterial({
      color: 0xdfe5ea,
      metalness: 1,
      roughness: 0.2,
      emissive: COLORS.turq,
      emissiveIntensity: 0,
      transparent: true,
    }),
  );
  fadeable.push(chrome);
  const handleGeometry = disposer.track(
    new THREE.CapsuleGeometry(0.018, 0.16, 4, 10),
  );
  const handle = new THREE.Mesh(handleGeometry, chrome);
  handle.rotation.z = Math.PI / 2;
  handle.position.set(-0.84, 0.86, DRIVER * 0.035);
  door.add(handle);
  const rearHandle = new THREE.Mesh(handleGeometry, paint);
  rearHandle.rotation.z = Math.PI / 2;
  rearHandle.position.set(-0.86, 0.88, DRIVER * (halfWidth(-0.86) + 0.012));
  shell.add(rearHandle);

  const mirrorGeometry = disposer.track(new THREE.SphereGeometry(0.075, 14, 10));
  for (const side of [-1, 1]) {
    const mirror = new THREE.Mesh(mirrorGeometry, paint);
    mirror.scale.set(1.3, 0.75, 0.9);
    if (side === DRIVER) {
      mirror.position.set(-0.1, 0.98, DRIVER * 0.1);
      door.add(mirror);
    } else {
      mirror.position.set(0.8, 0.98, side * (halfWidth(0.8) + 0.08));
      shell.add(mirror);
    }
  }

  const fin = new THREE.Mesh(
    disposer.track(new THREE.ConeGeometry(0.05, 0.11, 12)),
    trim,
  );
  fin.scale.set(2.1, 1, 0.55);
  fin.position.set(-0.62, roof(-0.62) + 0.045, 0);
  shell.add(fin);

  const tire = disposer.track(
    new THREE.MeshStandardMaterial({ color: 0x0d0f11, roughness: 0.88 }),
  );
  const alloy = disposer.track(
    new THREE.MeshStandardMaterial({
      color: 0xaab3bb,
      metalness: 0.95,
      roughness: 0.28,
    }),
  );
  const archDark = disposer.track(
    new THREE.MeshStandardMaterial({ color: 0x07090b, roughness: 0.95 }),
  );
  const archGeometry = disposer.track(
    new THREE.TorusGeometry(ARCH_R - 0.01, 0.03, 8, 28, Math.PI * 1.16),
  );
  for (const wx of WHEEL_X) {
    for (const side of [-1, 1]) {
      const wheel = buildWheel(disposer, tire, alloy, archDark);
      wheel.position.set(wx, WHEEL_R, side * (halfWidth(wx) - 0.125));
      group.add(wheel);
      const arch = new THREE.Mesh(archGeometry, archDark);
      arch.position.set(wx, WHEEL_R, side * (halfWidth(wx) - 0.012));
      arch.rotation.z = -Math.PI * 0.08;
      shell.add(arch);
    }
  }

  // Interior mínimo para que la cabina tenga forma en vista técnica.
  const seatGeometry = disposer.track(new THREE.BoxGeometry(0.42, 0.5, 0.42));
  for (const z of [-0.4, 0.4]) {
    const seat = new THREE.Mesh(seatGeometry, interior);
    seat.position.set(0.12, 0.62, z);
    seat.rotation.z = 0.12;
    group.add(seat);
  }
  const dash = new THREE.Mesh(
    disposer.track(new THREE.BoxGeometry(0.22, 0.22, 1.5)),
    interior,
  );
  dash.position.set(0.9, 0.82, 0);
  group.add(dash);
  const steering = new THREE.Mesh(
    disposer.track(new THREE.TorusGeometry(0.15, 0.018, 8, 28)),
    interior,
  );
  steering.position.set(0.66, 0.96, -0.38);
  steering.rotation.set(0, Math.PI / 2, 0.35);
  group.add(steering);

  // ---------- Capa técnica ----------
  const tech = new THREE.Group();
  group.add(tech);
  const nodePositions: Record<NodeId, [number, number, number]> = {
    antenna: [-0.62, roof(-0.62) - 0.06, 0],
    receiver: [-0.98, 1.0, 0.12],
    bcm: [0.78, 0.56, -0.16],
    actDF: [0.0, 0.76, -0.8],
    actDR: [-0.92, 0.78, -0.8],
    actPF: [0.0, 0.76, 0.8],
    actPR: [-0.92, 0.78, 0.8],
    latch: [-1.98, 0.84, 0],
    ecu: [1.5, 0.74, 0.4],
    engine: [1.46, 0.5, -0.04],
    immo: [0.66, 0.74, -0.38],
    start: [0.77, 0.9, -0.12],
    cluster: [0.8, 1.0, -0.38],
    lfDoor: [-0.02, 0.88, -0.86],
    lfCabin: [-0.25, 0.44, 0],
  };
  const nodeSize: Partial<Record<NodeId, [number, number, number]>> = {
    bcm: [0.2, 0.13, 0.26],
    receiver: [0.16, 0.07, 0.2],
    ecu: [0.2, 0.15, 0.24],
    engine: [0.62, 0.32, 0.66],
    immo: [0.1, 0.07, 0.1],
    cluster: [0.03, 0.12, 0.3],
    antenna: [0.07, 0.04, 0.07],
  };
  const nodeColor: Partial<Record<NodeId, number>> = {
    engine: COLORS.amber,
    cluster: COLORS.blue,
    start: COLORS.turqLight,
    lfDoor: COLORS.blue,
    lfCabin: COLORS.blue,
  };

  type NodeView = {
    object: THREE.Object3D;
    material: THREE.MeshStandardMaterial;
    line?: THREE.LineBasicMaterial;
    sprite: THREE.SpriteMaterial;
    shown: number;
  };
  const nodes = {} as Record<NodeId, NodeView>;
  const anchors: Record<string, THREE.Object3D> = {};
  const boxLike = new Set<NodeId>([
    "antenna",
    "receiver",
    "bcm",
    "ecu",
    "engine",
    "immo",
    "cluster",
  ]);
  for (const id of Object.keys(nodePositions) as NodeId[]) {
    const color = nodeColor[id] ?? COLORS.turq;
    const material = disposer.track(
      new THREE.MeshStandardMaterial({
        color: 0x0c1418,
        emissive: color,
        emissiveIntensity: 0,
        roughness: 0.5,
        metalness: 0.3,
        transparent: true,
        opacity: 0,
      }),
    );
    const holder = new THREE.Group();
    holder.position.set(...nodePositions[id]);
    let line: THREE.LineBasicMaterial | undefined;
    if (boxLike.has(id)) {
      const size = nodeSize[id] ?? [0.12, 0.08, 0.12];
      const geometry = disposer.track(new THREE.BoxGeometry(...size));
      holder.add(new THREE.Mesh(geometry, material));
      line = disposer.track(
        new THREE.LineBasicMaterial({
          color,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        }),
      );
      holder.add(
        new THREE.LineSegments(
          disposer.track(new THREE.EdgesGeometry(geometry)),
          line,
        ),
      );
    } else if (id === "start") {
      const button = new THREE.Mesh(
        disposer.track(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 24)),
        material,
      );
      button.rotation.z = Math.PI / 2;
      holder.add(button);
    } else if (id === "lfDoor" || id === "lfCabin") {
      const coil = new THREE.Mesh(
        disposer.track(new THREE.TorusGeometry(0.06, 0.012, 8, 22)),
        material,
      );
      coil.rotation.x = id === "lfCabin" ? Math.PI / 2 : 0;
      holder.add(coil);
    } else {
      // Actuadores y pestillo.
      const actuator = new THREE.Mesh(
        disposer.track(new THREE.CylinderGeometry(0.035, 0.035, 0.14, 14)),
        material,
      );
      holder.add(actuator);
    }
    const sprite = glowSprite(disposer, glow, color, id === "engine" ? 1.3 : 0.5);
    holder.add(sprite);
    tech.add(holder);
    anchors[id] = holder;
    nodes[id] = {
      object: holder,
      material,
      line,
      sprite: sprite.material,
      shown: 0,
    };
  }

  // Anillo de verificación alrededor del BCM.
  const shieldMaterial = disposer.track(
    new THREE.MeshBasicMaterial({
      color: COLORS.amber,
      transparent: true,
      opacity: 0,
      depthTest: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  const shieldArc = new THREE.Mesh(
    disposer.track(new THREE.TorusGeometry(0.27, 0.011, 6, 48, Math.PI * 1.45)),
    shieldMaterial,
  );
  const shieldFull = new THREE.Mesh(
    disposer.track(new THREE.TorusGeometry(0.27, 0.014, 6, 56)),
    shieldMaterial,
  );
  const shield = new THREE.Group();
  shield.add(shieldArc, shieldFull);
  shield.position.set(...nodePositions.bcm);
  shield.renderOrder = 22;
  tech.add(shield);

  // Cableado conceptual.
  const v = (id: NodeId) => new THREE.Vector3(...nodePositions[id]);
  const route = (points: THREE.Vector3[]) =>
    new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.35);
  const floor = (p: THREE.Vector3, y = 0.4) => new THREE.Vector3(p.x, y, p.z);
  const headPos = new THREE.Vector3(1.98, 0.64, -0.6);
  const tailPos = new THREE.Vector3(-2.06, 0.84, -0.58);
  anchors.head = new THREE.Object3D();
  anchors.head.position.copy(headPos);
  anchors.handle = new THREE.Object3D();
  anchors.handle.position.set(0.06, 0.9, -0.96);
  anchors.roof = new THREE.Object3D();
  anchors.roof.position.set(-0.62, roof(-0.62) + 0.12, 0);
  anchors.zone = new THREE.Object3D();
  anchors.zone.position.set(0.1, 0.02, -2.3);
  tech.add(anchors.head, anchors.handle, anchors.roof, anchors.zone);

  const viaFloor = (a: NodeId, b: NodeId) =>
    route([v(a), floor(v(a)), floor(v(b)), v(b)]);
  const curves: Record<WireId, THREE.Curve<THREE.Vector3>> = {
    antRx: route([v("antenna"), new THREE.Vector3(-0.85, 1.2, 0.05), v("receiver")]),
    rxBcm: route([
      v("receiver"),
      new THREE.Vector3(-0.9, 0.5, 0.3),
      new THREE.Vector3(0.2, 0.36, 0.2),
      v("bcm"),
    ]),
    bcmActDF: viaFloor("bcm", "actDF"),
    bcmActDR: viaFloor("bcm", "actDR"),
    bcmActPF: viaFloor("bcm", "actPF"),
    bcmActPR: viaFloor("bcm", "actPR"),
    bcmLatch: route([
      v("bcm"),
      floor(v("bcm"), 0.36),
      new THREE.Vector3(-1.4, 0.4, 0),
      v("latch"),
    ]),
    bcmHead: route([v("bcm"), new THREE.Vector3(1.3, 0.5, -0.5), headPos]),
    bcmTail: route([
      v("bcm"),
      new THREE.Vector3(0.2, 0.34, -0.5),
      new THREE.Vector3(-1.5, 0.42, -0.6),
      tailPos,
    ]),
    bcmEcu: route([v("bcm"), new THREE.Vector3(1.15, 0.5, 0.15), v("ecu")]),
    lfBcm: route([v("lfDoor"), new THREE.Vector3(0.3, 0.5, -0.6), v("bcm")]),
    startImmo: route([
      v("start"),
      new THREE.Vector3(0.72, 0.8, -0.26),
      v("immo"),
    ]),
    immoEcu: route([
      v("immo"),
      new THREE.Vector3(1.0, 0.56, -0.1),
      v("ecu"),
    ]),
    ecuEngine: route([v("ecu"), new THREE.Vector3(1.55, 0.6, 0.15), v("engine")]),
  };
  const wires = {} as Record<
    WireId,
    { material: THREE.MeshBasicMaterial; shown: number }
  >;
  for (const id of Object.keys(curves) as WireId[]) {
    const material = disposer.track(
      new THREE.MeshBasicMaterial({
        color: COLORS.turq,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const tube = new THREE.Mesh(
      disposer.track(new THREE.TubeGeometry(curves[id], 28, 0.007, 5)),
      material,
    );
    tube.renderOrder = 10;
    tech.add(tube);
    wires[id] = { material, shown: 0 };
  }

  // Destellos de faros y calaveras.
  const lightSprites: { sprite: THREE.SpriteMaterial; kind: "head" | "tail" }[] =
    [];
  for (const side of [-1, 1]) {
    const head = glowSprite(disposer, glow, 0xdff2ff, 1.25);
    head.position.set(2.04, 0.64, side * 0.6);
    const tail = glowSprite(disposer, glow, COLORS.red, 1.05);
    tail.position.set(-2.12, 0.85, side * 0.58);
    group.add(head, tail);
    lightSprites.push(
      { sprite: head.material, kind: "head" },
      { sprite: tail.material, kind: "tail" },
    );
  }

  const zero = <K extends string>(keys: K[]) =>
    Object.fromEntries(keys.map((k) => [k, 0])) as Record<K, number>;
  const targets: VehicleTargets = {
    xray: 0,
    door: 0,
    trunk: 0,
    unlocked: 0,
    head: 0,
    tail: 0,
    engine: 0,
    shield: 0,
    shieldOk: 0,
    handle: 0,
    nodes: zero(Object.keys(nodePositions) as NodeId[]),
    wires: zero(Object.keys(curves) as WireId[]),
  };
  const shown = {
    xray: 0,
    door: 0,
    trunk: 0,
    unlocked: 0,
    head: 0,
    tail: 0,
    engine: 0,
    shield: 0,
    shieldOk: 0,
    handle: 0,
  };
  const actuatorIds: NodeId[] = ["actDF", "actDR", "actPF", "actPR"];
  const lockedColor = new THREE.Color(COLORS.amber);
  const unlockedColor = new THREE.Color(COLORS.turq);
  const okColor = new THREE.Color(COLORS.turq);
  const waitColor = new THREE.Color(COLORS.amber);

  return {
    group,
    targets,
    anchors,
    curves,
    length: LENGTH,
    update(dt, time, camera) {
      shown.xray = damp(shown.xray, targets.xray, 4.5, dt);
      shown.door = damp(shown.door, targets.door, 3.2, dt);
      shown.trunk = damp(shown.trunk, targets.trunk, 2.6, dt);
      shown.unlocked = damp(shown.unlocked, targets.unlocked, 10, dt);
      shown.head = damp(shown.head, targets.head, 26, dt);
      shown.tail = damp(shown.tail, targets.tail, 26, dt);
      shown.engine = damp(shown.engine, targets.engine, 3, dt);
      shown.shield = damp(shown.shield, targets.shield, 9, dt);
      shown.shieldOk = damp(shown.shieldOk, targets.shieldOk, 9, dt);
      shown.handle = damp(shown.handle, targets.handle, 12, dt);

      const solid = 1 - shown.xray;
      const opacity = 0.13 + solid * 0.87;
      const see = opacity < 0.985;
      for (const material of fadeable) {
        const base = material === glass ? 0.78 : 1;
        material.opacity = base * opacity;
        material.transparent = see || material === glass;
        material.depthWrite = !see;
      }
      cabinMaterial.opacity = solid;
      cabinMaterial.visible = solid > 0.02;
      interior.opacity = 0.35 + solid * 0.65;
      rim.uniforms.uOpacity.value = shown.xray * 0.85;

      door.rotation.y = -shown.door * 0.98;
      trunk.rotation.z = -shown.trunk * 0.95;

      headMaterial.emissiveIntensity = 0.12 + shown.head * 3.4;
      tailMaterial.emissiveIntensity = 0.14 + shown.tail * 3;
      for (const light of lightSprites) {
        light.sprite.opacity =
          (light.kind === "head" ? shown.head : shown.tail) * 0.8;
      }
      chrome.emissiveIntensity = shown.handle * 1.6;

      // El motor encendido vibra ligeramente.
      shell.position.y =
        shown.engine > 0.02 ? Math.sin(time * 46) * 0.0035 * shown.engine : 0;

      const lockTint = lockedColor.clone().lerp(unlockedColor, shown.unlocked);
      for (const id of Object.keys(nodes) as NodeId[]) {
        const node = nodes[id];
        const target =
          id === "engine"
            ? Math.max(targets.nodes[id], targets.engine * 0.8)
            : targets.nodes[id];
        node.shown = damp(node.shown, target, 9, dt);
        const base = shown.xray * 0.55;
        node.material.opacity = clamp01(base + node.shown);
        node.material.emissiveIntensity = 0.12 * shown.xray + node.shown * 2.4;
        if (node.line) node.line.opacity = clamp01(base * 0.9 + node.shown);
        node.sprite.opacity = node.shown * 0.75;
        node.object.visible = node.material.opacity > 0.02;
        if (actuatorIds.includes(id)) {
          node.material.emissive.copy(lockTint);
          node.sprite.color.copy(lockTint);
          node.object.position.y =
            nodePositions[id][1] + shown.unlocked * 0.05;
        }
      }
      for (const id of Object.keys(wires) as WireId[]) {
        const wire = wires[id];
        wire.shown = damp(wire.shown, targets.wires[id], 9, dt);
        wire.material.opacity = shown.xray * 0.16 + wire.shown * 0.75;
      }

      shield.visible = shown.shield > 0.02;
      if (shield.visible) {
        shield.quaternion.copy(camera.quaternion);
        shieldArc.rotation.z = -time * 3.2;
        shieldArc.visible = shown.shieldOk < 0.5;
        shieldFull.visible = !shieldArc.visible;
        shieldMaterial.color.copy(waitColor).lerp(okColor, shown.shieldOk);
        shieldMaterial.opacity = shown.shield;
        shield.scale.setScalar(1 + shown.shieldOk * 0.12);
      }
    },
  };
}
