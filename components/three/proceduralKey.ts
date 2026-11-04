import type * as THREE_NS from "three";
import type { HotspotId } from "./models";

type Three = typeof THREE_NS;

/**
 * Flip key (llave tipo navaja) modelled from the reference photos supplied
 * by the business: two-piece black shell, rubber pad with three buttons
 * (lock, trunk, unlock), red panic button on the side, chrome blade-release
 * button, LED, chrome key ring and a laser-cut blade that flips open.
 *
 * Built from primitives so it weighs nothing to download. It illustrates
 * the type of key the business works with; it is not a specific brand.
 */

const L = 2.36; // shell length (Y)
const W = 1.06; // shell width (X)
const T = 0.26; // extrude depth (Z) before bevel
const BEVEL = 0.09;
const SEAM_Y = 0.42; // split between head and blade housing
const FRONT_Z = T / 2 + BEVEL;

function shellShape(
  THREE: Three,
  part: "head" | "housing",
  gap: number,
): THREE_NS.Shape {
  const r = 0.36;
  const hw = W / 2;
  const top = L / 2;
  const bottom = -L / 2;
  const s = new THREE.Shape();
  if (part === "head") {
    const yTop = SEAM_Y - gap;
    s.moveTo(-hw, yTop);
    s.lineTo(-hw, bottom + r);
    s.quadraticCurveTo(-hw, bottom, -hw + r, bottom);
    s.lineTo(hw - r, bottom);
    s.quadraticCurveTo(hw, bottom, hw, bottom + r);
    s.lineTo(hw, yTop);
    s.closePath();
  } else {
    const yBottom = SEAM_Y + gap;
    // The blade housing narrows slightly toward the tip.
    const tw = hw - 0.05;
    s.moveTo(-hw, yBottom);
    s.lineTo(hw, yBottom);
    s.lineTo(tw, top - r);
    s.quadraticCurveTo(tw, top, tw - r, top);
    s.lineTo(-tw + r, top);
    s.quadraticCurveTo(-tw, top, -tw, top - r);
    s.closePath();
  }
  return s;
}

function roundedRect(THREE: Three, w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** White line glyph on a rubber-black canvas, mapped onto a button face. */
function glyphTexture(THREE: Three, id: "lock" | "unlock" | "trunk") {
  const w = 320;
  const h = 200;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#161a19";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#f4f6f5";
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const cx = w / 2;
  const cy = h / 2 + 8;
  if (id === "trunk") {
    // Sedan side profile (same idea as the trunk icon on real keys).
    ctx.beginPath();
    ctx.moveTo(cx - 94, cy + 18);
    ctx.lineTo(cx - 94, cy);
    ctx.quadraticCurveTo(cx - 92, cy - 10, cx - 70, cy - 12);
    ctx.lineTo(cx - 44, cy - 16);
    ctx.lineTo(cx - 22, cy - 40);
    ctx.lineTo(cx + 34, cy - 40);
    ctx.lineTo(cx + 60, cy - 14);
    ctx.lineTo(cx + 90, cy - 10);
    ctx.quadraticCurveTo(cx + 96, cy, cx + 94, cy + 18);
    ctx.closePath();
    ctx.stroke();
    for (const wx of [cx - 52, cx + 52]) {
      ctx.beginPath();
      ctx.arc(wx, cy + 20, 17, 0, Math.PI * 2);
      ctx.fillStyle = "#161a19";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(wx, cy + 20, 15, Math.PI, Math.PI * 2);
      ctx.stroke();
    }
  } else {
    // Padlock: body + shackle (closed or open).
    ctx.beginPath();
    ctx.roundRect(cx - 34, cy - 18, 68, 52, 10);
    ctx.stroke();
    ctx.beginPath();
    if (id === "lock") {
      ctx.moveTo(cx - 20, cy - 18);
      ctx.lineTo(cx - 20, cy - 36);
      ctx.arc(cx, cy - 36, 20, Math.PI, 0);
      ctx.lineTo(cx + 20, cy - 18);
    } else {
      ctx.moveTo(cx - 20, cy - 18);
      ctx.lineTo(cx - 20, cy - 42);
      ctx.arc(cx, cy - 42, 20, Math.PI, -0.15);
    }
    ctx.stroke();
    ctx.fillStyle = "#f4f6f5";
    ctx.fillRect(cx - 4, cy + 2, 8, 16);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** Planar UVs on the XY plane so a texture covers the front face. */
function planarUV(geo: THREE_NS.BufferGeometry) {
  geo.computeBoundingBox();
  const bb = geo.boundingBox;
  if (!bb) return;
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const w = bb.max.x - bb.min.x;
  const h = bb.max.y - bb.min.y;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) - bb.min.x) / w, (pos.getY(i) - bb.min.y) / h);
  }
  uv.needsUpdate = true;
}

export type ProceduralKey = {
  group: THREE_NS.Group;
  buttons: Map<HotspotId, THREE_NS.Object3D>;
  ledMaterial: THREE_NS.MeshStandardMaterial;
  /** 0 = folded inside the housing, 1 = fully open. */
  setBlade: (open: number) => void;
  dispose: () => void;
};

export function buildProceduralKey(THREE: Three): ProceduralKey {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T) => {
    disposables.push(item);
    return item;
  };
  const group = new THREE.Group();

  /* Materials */
  const shellMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x1a1d1c,
      roughness: 0.62,
      metalness: 0,
      clearcoat: 0.25,
      clearcoatRoughness: 0.6,
      sheen: 0.4,
      sheenRoughness: 0.8,
      sheenColor: new THREE.Color(0x3a403e),
    }),
  );
  const padMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x0d0f0e,
      roughness: 0.35,
      clearcoat: 0.9,
      clearcoatRoughness: 0.15,
    }),
  );
  const chrome = track(
    new THREE.MeshStandardMaterial({
      color: 0xe9ecee,
      metalness: 1,
      roughness: 0.12,
    }),
  );
  const steel = track(
    new THREE.MeshStandardMaterial({
      color: 0xc9ced2,
      metalness: 1,
      roughness: 0.28,
    }),
  );
  const red = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xe2231a,
      roughness: 0.45,
      clearcoat: 0.5,
    }),
  );

  /* Shell: head + blade housing, separated by a thin seam */
  const extrude = (shape: THREE_NS.Shape, depth = T, bevel = BEVEL) => {
    const geo = track(
      new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelThickness: bevel,
        bevelSize: bevel * 0.85,
        bevelSegments: 10,
        curveSegments: 28,
      }),
    );
    geo.translate(0, 0, -depth / 2);
    return geo;
  };
  for (const part of ["head", "housing"] as const) {
    const mesh = new THREE.Mesh(
      extrude(shellShape(THREE, part, 0.012)),
      shellMat,
    );
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  // Dark core visible inside the seam.
  const core = new THREE.Mesh(
    track(new THREE.BoxGeometry(W - 0.02, 0.05, T + BEVEL)),
    track(new THREE.MeshStandardMaterial({ color: 0x050606, roughness: 1 })),
  );
  core.position.y = SEAM_Y;
  group.add(core);

  /* Rubber pad with three buttons (front) */
  const padW = 0.78;
  const padH = 1.34;
  const padY = -0.27;
  const pad = new THREE.Mesh(
    extrude(roundedRect(THREE, padW, padH, 0.16), 0.03, 0.025),
    padMat,
  );
  pad.position.set(0.02, padY, FRONT_Z - 0.006);
  group.add(pad);

  const buttons = new Map<HotspotId, THREE_NS.Object3D>();
  const btnH = 0.405;
  const btnW = padW - 0.1;
  const btnGeo = extrude(roundedRect(THREE, btnW, btnH, 0.1), 0.035, 0.022);
  planarUV(btnGeo);
  const layout: { id: "lock" | "trunk" | "unlock"; y: number }[] = [
    { id: "lock", y: padY + btnH + 0.025 },
    { id: "trunk", y: padY },
    { id: "unlock", y: padY - btnH - 0.025 },
  ];
  for (const { id, y } of layout) {
    const texture = glyphTexture(THREE, id);
    if (texture) track(texture);
    const material = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        map: texture ?? undefined,
        roughness: 0.5,
        clearcoat: 0.6,
        clearcoatRoughness: 0.3,
      }),
    );
    const button = new THREE.Mesh(btnGeo, material);
    const baseZ = FRONT_Z + 0.035;
    button.position.set(0.02, y, baseZ);
    button.userData = { id, baseZ, axis: "z" };
    button.castShadow = true;
    group.add(button);
    buttons.set(id, button);
  }

  /* Red panic button on the right edge (visible from front and back) */
  const panicGeo = extrude(roundedRect(THREE, 0.42, 0.2, 0.08), 0.04, 0.03);
  const panic = new THREE.Mesh(panicGeo, red);
  panic.rotation.y = Math.PI / 2;
  panic.rotation.z = Math.PI / 2;
  const panicBaseX = W / 2 + BEVEL * 0.7;
  panic.position.set(panicBaseX, -0.72, 0);
  panic.userData = { id: "panic", baseX: panicBaseX, axis: "x" };
  panic.castShadow = true;
  group.add(panic);
  buttons.set("panic", panic);

  /* Chrome blade-release button */
  const release = new THREE.Group();
  const releaseCap = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.105, 0.115, 0.07, 40)),
    chrome,
  );
  releaseCap.rotation.x = Math.PI / 2;
  release.add(releaseCap);
  const releaseRim = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.115, 0.018, 12, 40)),
    chrome,
  );
  releaseRim.position.z = -0.02;
  release.add(releaseRim);
  const releaseBaseZ = FRONT_Z + 0.02;
  release.position.set(0.22, 0.94, releaseBaseZ);
  release.userData = { id: "blade", baseZ: releaseBaseZ, axis: "z" };
  group.add(release);
  buttons.set("blade", release);

  /* LED */
  const ledMaterial = track(
    new THREE.MeshStandardMaterial({
      color: 0x0b0d0c,
      emissive: 0xff3b30,
      emissiveIntensity: 0,
      roughness: 0.2,
    }),
  );
  const led = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.028, 16, 16)),
    ledMaterial,
  );
  led.position.set(0.34, 0.6, FRONT_Z - 0.005);
  group.add(led);

  /* Chrome key ring at the head end */
  const ringCurve = new THREE.CurvePath<THREE_NS.Vector3>();
  const rw = 0.2;
  const ringTop = -L / 2 + 0.12;
  const ringBottom = -L / 2 - 0.3;
  const rr = 0.13;
  const V = (x: number, y: number) => new THREE.Vector3(x, y, 0);
  ringCurve.add(new THREE.LineCurve3(V(-rw, ringTop), V(-rw, ringBottom + rr)));
  ringCurve.add(
    new THREE.QuadraticBezierCurve3(
      V(-rw, ringBottom + rr),
      V(-rw, ringBottom),
      V(-rw + rr, ringBottom),
    ),
  );
  ringCurve.add(
    new THREE.LineCurve3(V(-rw + rr, ringBottom), V(rw - rr, ringBottom)),
  );
  ringCurve.add(
    new THREE.QuadraticBezierCurve3(
      V(rw - rr, ringBottom),
      V(rw, ringBottom),
      V(rw, ringBottom + rr),
    ),
  );
  ringCurve.add(new THREE.LineCurve3(V(rw, ringBottom + rr), V(rw, ringTop)));
  const ring = new THREE.Mesh(
    track(new THREE.TubeGeometry(ringCurve, 80, 0.042, 16, false)),
    chrome,
  );
  ring.castShadow = true;
  group.add(ring);

  /* Laser-cut blade on a pivot inside the housing */
  const bladePivot = new THREE.Group();
  bladePivot.position.set(0.22, 0.94, 0);
  group.add(bladePivot);

  const bladeLen = 1.58;
  const bw = 0.19;
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-bw / 2, 0);
  bladeShape.lineTo(bw / 2, 0);
  bladeShape.lineTo(bw / 2, bladeLen - 0.12);
  bladeShape.lineTo(0.02, bladeLen);
  bladeShape.lineTo(-bw / 2, bladeLen - 0.05);
  bladeShape.closePath();
  const bladeGeo = track(
    new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.07,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
    }),
  );
  bladeGeo.translate(0, 0.12, -0.035);
  const blade = new THREE.Mesh(bladeGeo, steel);
  blade.castShadow = true;
  bladePivot.add(blade);

  // Wavy laser track milled on both faces.
  const pts: THREE_NS.Vector3[] = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    pts.push(
      new THREE.Vector3(
        Math.sin(t * Math.PI * 5) * 0.035,
        0.26 + t * (bladeLen - 0.32),
        0,
      ),
    );
  }
  const trackCurve = new THREE.CatmullRomCurve3(pts);
  const grooveMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x7e868c,
      metalness: 1,
      roughness: 0.45,
    }),
  );
  const grooveGeo = track(
    new THREE.TubeGeometry(trackCurve, 120, 0.026, 8, false),
  );
  for (const z of [0.041, -0.041]) {
    const groove = new THREE.Mesh(grooveGeo, grooveMat);
    groove.position.z = z;
    groove.scale.z = 0.35;
    bladePivot.add(groove);
  }
  // Pivot hub.
  const hub = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.12, 0.12, 0.1, 32)),
    steel,
  );
  hub.rotation.x = Math.PI / 2;
  hub.position.y = 0.05;
  bladePivot.add(hub);

  const setBlade = (open: number) => {
    // Folded: blade lies inside the housing pointing toward the ring.
    bladePivot.rotation.z = Math.PI * (1 - open);
    bladePivot.visible = open > 0.02;
  };
  setBlade(0);

  return {
    group,
    buttons,
    ledMaterial,
    setBlade,
    dispose: () => {
      for (const item of disposables) item.dispose();
    },
  };
}
