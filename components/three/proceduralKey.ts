import type * as THREE_NS from "three";
import type { HotspotId } from "./models";

type Three = typeof THREE_NS;

function roundedRect(
  THREE: Three,
  w: number,
  h: number,
  r: number,
  taper = 0,
): THREE_NS.Shape {
  // Slightly narrower at the bottom for a fob silhouette.
  const s = new THREE.Shape();
  const top = w / 2;
  const bottom = w / 2 - taper;
  s.moveTo(-bottom + r, -h / 2);
  s.lineTo(bottom - r, -h / 2);
  s.quadraticCurveTo(bottom, -h / 2, bottom, -h / 2 + r);
  s.lineTo(top, h / 2 - r);
  s.quadraticCurveTo(top, h / 2, top - r, h / 2);
  s.lineTo(-top + r, h / 2);
  s.quadraticCurveTo(-top, h / 2, -top, h / 2 - r);
  s.lineTo(-bottom, -h / 2 + r);
  s.quadraticCurveTo(-bottom, -h / 2, -bottom + r, -h / 2);
  return s;
}

/** Draws a simple white glyph for each button on a canvas texture. */
function glyphTexture(THREE: Three, id: HotspotId) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#1f2623";
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = id === "panic" ? "#ff6b5e" : "#e9ecef";
  ctx.fillStyle = ctx.strokeStyle;
  ctx.lineWidth = 16;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const c = size / 2;
  if (id === "lock" || id === "unlock") {
    ctx.strokeRect(c - 46, c - 6, 92, 74);
    ctx.beginPath();
    if (id === "lock") {
      ctx.arc(c, c - 6, 34, Math.PI, 0);
    } else {
      ctx.arc(c - 20, c - 26, 34, Math.PI, -0.2);
    }
    ctx.stroke();
  } else if (id === "trunk") {
    ctx.beginPath();
    ctx.moveTo(c - 80, c + 30);
    ctx.lineTo(c - 50, c - 20);
    ctx.lineTo(c + 40, c - 20);
    ctx.lineTo(c + 80, c + 30);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(c + 40, c - 20);
    ctx.lineTo(c + 70, c - 60);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(c, c - 64);
    ctx.lineTo(c + 64, c + 50);
    ctx.lineTo(c - 64, c + 50);
    ctx.closePath();
    ctx.stroke();
    ctx.fillRect(c - 7, c - 20, 14, 40);
    ctx.fillRect(c - 7, c + 28, 14, 12);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export type ProceduralKey = {
  group: THREE_NS.Group;
  buttons: Map<HotspotId, THREE_NS.Mesh>;
  led: THREE_NS.Mesh;
  ledMaterial: THREE_NS.MeshStandardMaterial;
  dispose: () => void;
};

/**
 * Generic smart key built from primitives: plastic shell, chrome trim,
 * four rubber buttons, LED, metal emergency blade and key ring.
 * It is an illustration, not a model of a specific brand or product.
 */
export function buildProceduralKey(THREE: Three): ProceduralKey {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T) => {
    disposables.push(item);
    return item;
  };

  const group = new THREE.Group();

  const plastic = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x151b18,
      roughness: 0.42,
      metalness: 0.05,
      clearcoat: 0.8,
      clearcoatRoughness: 0.25,
    }),
  );
  const chrome = track(
    new THREE.MeshStandardMaterial({
      color: 0xdfe3e6,
      metalness: 1,
      roughness: 0.18,
    }),
  );
  const accent = track(
    new THREE.MeshStandardMaterial({
      color: 0x06bd92,
      metalness: 0.4,
      roughness: 0.35,
      emissive: 0x06bd92,
      emissiveIntensity: 0.15,
    }),
  );

  // Shell
  const shellShape = roundedRect(THREE, 1.1, 2.15, 0.48, 0.1);
  const shellGeo = track(
    new THREE.ExtrudeGeometry(shellShape, {
      depth: 0.3,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.08,
      bevelSegments: 8,
      curveSegments: 32,
    }),
  );
  shellGeo.center();
  const shell = new THREE.Mesh(shellGeo, plastic);
  shell.castShadow = true;
  group.add(shell);

  // Chrome trim around the shell
  const trimGeo = track(
    new THREE.ExtrudeGeometry(roundedRect(THREE, 1.3, 2.33, 0.56, 0.11), {
      depth: 0.07,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 3,
      curveSegments: 32,
    }),
  );
  trimGeo.center();
  const trim = new THREE.Mesh(trimGeo, chrome);
  group.add(trim);

  // Accent line on the side
  const lineGeo = track(
    new THREE.ExtrudeGeometry(roundedRect(THREE, 1.33, 2.36, 0.57, 0.11), {
      depth: 0.012,
      bevelEnabled: false,
      curveSegments: 32,
    }),
  );
  lineGeo.center();
  const line = new THREE.Mesh(lineGeo, accent);
  line.position.z = -0.05;
  group.add(line);

  // Buttons
  const buttons = new Map<HotspotId, THREE_NS.Mesh>();
  const layout: { id: HotspotId; y: number }[] = [
    { id: "lock", y: 0.56 },
    { id: "unlock", y: 0.16 },
    { id: "trunk", y: -0.24 },
    { id: "panic", y: -0.64 },
  ];
  const buttonGeo = track(
    new THREE.ExtrudeGeometry(roundedRect(THREE, 0.62, 0.3, 0.13), {
      depth: 0.05,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 4,
      curveSegments: 16,
    }),
  );
  buttonGeo.center();
  // Planar UVs so the glyph texture maps onto the front face.
  buttonGeo.computeBoundingBox();
  const bb = buttonGeo.boundingBox;
  if (bb) {
    const pos = buttonGeo.attributes.position;
    const uv = buttonGeo.attributes.uv;
    const w = bb.max.x - bb.min.x;
    const h = bb.max.y - bb.min.y;
    for (let i = 0; i < pos.count; i++) {
      // Keep the glyph square: sample a centered square region.
      const u = (pos.getX(i) - bb.min.x) / w;
      const v = (pos.getY(i) - bb.min.y) / h;
      uv.setXY(i, 0.5 + (u - 0.5) * (w / h), v);
    }
    uv.needsUpdate = true;
  }
  for (const { id, y } of layout) {
    const texture = glyphTexture(THREE, id);
    if (texture) track(texture);
    const material = track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: texture ?? undefined,
        roughness: 0.75,
        metalness: 0,
      }),
    );
    const button = new THREE.Mesh(buttonGeo, material);
    button.position.set(0, y, 0.24);
    button.userData = { id, baseZ: 0.24 };
    button.castShadow = true;
    group.add(button);
    buttons.set(id, button);
  }

  // LED
  const ledMaterial = track(
    new THREE.MeshStandardMaterial({
      color: 0x0a3d31,
      emissive: 0x06bd92,
      emissiveIntensity: 0.2,
      roughness: 0.3,
    }),
  );
  const ledGeo = track(new THREE.SphereGeometry(0.045, 20, 20));
  const led = new THREE.Mesh(ledGeo, ledMaterial);
  led.position.set(0, 0.9, 0.24);
  group.add(led);

  // Emergency blade (top) with stepped cuts
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.09, 0);
  bladeShape.lineTo(0.09, 0);
  bladeShape.lineTo(0.09, 0.62);
  bladeShape.lineTo(0.03, 0.72);
  bladeShape.lineTo(-0.09, 0.72);
  bladeShape.lineTo(-0.09, 0.56);
  bladeShape.lineTo(-0.04, 0.5);
  bladeShape.lineTo(-0.09, 0.42);
  bladeShape.lineTo(-0.04, 0.33);
  bladeShape.lineTo(-0.09, 0.24);
  bladeShape.lineTo(-0.05, 0.16);
  bladeShape.lineTo(-0.09, 0.08);
  bladeShape.closePath();
  const bladeGeo = track(
    new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2,
    }),
  );
  const blade = new THREE.Mesh(bladeGeo, chrome);
  blade.position.set(0.32, 1.02, -0.03);
  blade.rotation.z = -0.12;
  blade.castShadow = true;
  group.add(blade);

  // Key ring
  const ringGeo = track(new THREE.TorusGeometry(0.2, 0.03, 16, 48));
  const ring = new THREE.Mesh(ringGeo, chrome);
  ring.position.set(-0.3, 1.24, 0);
  ring.rotation.y = Math.PI / 2.4;
  group.add(ring);

  return {
    group,
    buttons,
    led,
    ledMaterial,
    dispose: () => {
      for (const item of disposables) item.dispose();
    },
  };
}
