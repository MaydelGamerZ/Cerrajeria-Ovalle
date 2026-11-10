import * as THREE from "three";
import {
  COLORS,
  type Disposer,
  damp,
  glowSprite,
  roundedRect,
  superShape,
} from "./sceneKit";

/**
 * Control remoto y llave inteligente genéricos, sin marca. Son ilustraciones
 * originales construidas en código: carcasa de dos piezas con unión visible,
 * aro metálico, botones de goma individuales con ícono, LED y detalles del
 * reverso (tapa de batería y tornillo).
 */

export type FobVariant = "remote" | "smart";
export type FobButtonId =
  | "lock"
  | "unlock"
  | "trunk"
  | "remoteStart"
  | "panic";

export type Fob = {
  variant: FobVariant;
  /** Posición y escala en la escena. */
  group: THREE.Group;
  /** Rotación interactiva (arrastre del usuario). */
  body: THREE.Group;
  /** Mallas que responden al toque; `userData.button` indica cuál. */
  targets: THREE.Mesh[];
  /** Punto desde el que sale la señal. */
  tip: THREE.Object3D;
  buttonAnchor: (id: FobButtonId) => THREE.Object3D | undefined;
  /** Respuesta inmediata al toque (se hunde y regresa). */
  tap: (id: FobButtonId) => void;
  /** Nivel sostenido 0–1 dictado por la línea de tiempo. */
  hold: (id: FobButtonId | null, level: number) => void;
  setLed: (level: number) => void;
  update: (dt: number) => void;
};

type Kit = {
  disposer: Disposer;
  grain: THREE.Texture;
  glow: THREE.Texture;
};

const PRESS_DEPTH = 0.015;

function drawIcon(id: FobButtonId, color: string) {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const lockBody = () => {
    ctx.beginPath();
    ctx.roundRect(36, 60, 56, 44, 8);
    ctx.fill();
  };

  if (id === "lock") {
    lockBody();
    ctx.beginPath();
    ctx.moveTo(48, 60);
    ctx.lineTo(48, 44);
    ctx.arc(64, 44, 16, Math.PI, 0);
    ctx.lineTo(80, 60);
    ctx.stroke();
  } else if (id === "unlock") {
    lockBody();
    ctx.beginPath();
    ctx.moveTo(48, 44);
    ctx.lineTo(48, 38);
    ctx.arc(64, 38, 16, Math.PI, 0);
    ctx.lineTo(80, 60);
    ctx.stroke();
  } else if (id === "trunk") {
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(16, 86);
    ctx.lineTo(16, 72);
    ctx.lineTo(34, 68);
    ctx.lineTo(48, 52);
    ctx.lineTo(76, 52);
    ctx.lineTo(90, 68);
    ctx.lineTo(108, 72);
    ctx.lineTo(108, 86);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(90, 66);
    ctx.lineTo(114, 42);
    ctx.stroke();
    for (const x of [40, 86]) {
      ctx.beginPath();
      ctx.arc(x, 90, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === "remoteStart") {
    ctx.beginPath();
    ctx.arc(64, 66, 30, -Math.PI * 0.35, Math.PI * 1.25);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(64, 26);
    ctx.lineTo(86, 34);
    ctx.lineTo(70, 52);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(64, 50);
    ctx.lineTo(64, 68);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(26, 54);
    ctx.lineTo(44, 54);
    ctx.lineTo(66, 34);
    ctx.lineTo(66, 94);
    ctx.lineTo(44, 74);
    ctx.lineTo(26, 74);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 7;
    for (const r of [16, 30]) {
      ctx.beginPath();
      ctx.arc(70, 64, r, -Math.PI * 0.3, Math.PI * 0.3);
      ctx.stroke();
    }
  }
  return canvas;
}

function drawBackLabel() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  ctx.strokeStyle = "rgba(190,200,208,0.5)";
  ctx.fillStyle = "rgba(190,200,208,0.62)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(8, 8, 240, 304, 26);
  ctx.stroke();
  // Batería y polaridad.
  ctx.beginPath();
  ctx.arc(128, 120, 56, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = "600 44px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("+", 128, 136);
  ctx.font = "600 26px system-ui, sans-serif";
  ctx.fillText("CR2032", 128, 230);
  ctx.font = "500 22px system-ui, sans-serif";
  ctx.fillText("3 V", 128, 264);
  return canvas;
}

export function createFob(variant: FobVariant, kit: Kit): Fob {
  const { disposer, grain, glow } = kit;
  const smart = variant === "smart";
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);

  const plastic = disposer.track(
    new THREE.MeshStandardMaterial({
      color: 0x101316,
      roughness: 0.58,
      metalness: 0.08,
      bumpMap: grain,
      bumpScale: 0.6,
      roughnessMap: grain,
    }),
  );
  const gloss = disposer.track(
    new THREE.MeshPhysicalMaterial({
      color: 0x06080a,
      roughness: 0.16,
      metalness: 0.2,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    }),
  );
  const rubber = disposer.track(
    new THREE.MeshStandardMaterial({
      color: 0x191c20,
      roughness: 0.9,
      metalness: 0,
      bumpMap: grain,
      bumpScale: 0.25,
    }),
  );
  const redRubber = disposer.track(
    new THREE.MeshStandardMaterial({
      color: 0xa9231b,
      roughness: 0.82,
      metalness: 0,
    }),
  );
  const chrome = disposer.track(
    new THREE.MeshStandardMaterial({
      color: 0xdde3e8,
      roughness: 0.17,
      metalness: 1,
    }),
  );
  const ledMaterial = disposer.track(
    new THREE.MeshStandardMaterial({
      color: 0x0d2a24,
      emissive: COLORS.turq,
      emissiveIntensity: 0.15,
      roughness: 0.3,
    }),
  );

  const mesh = (
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    parent: THREE.Object3D = body,
  ) => {
    const m = new THREE.Mesh(disposer.track(geometry), material);
    m.castShadow = true;
    parent.add(m);
    return m;
  };

  // --- Carcasa de dos piezas con unión ---------------------------------
  const outline = smart
    ? superShape(0.66, 1.36, 3, 0.1)
    : superShape(0.7, 1.42, 5, 0.06);
  const shellGeometry = new THREE.ExtrudeGeometry(outline, {
    depth: 0.03,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.045,
    bevelSegments: 7,
  });
  const front = mesh(shellGeometry, plastic);
  front.position.z = 0.08;
  const back = mesh(shellGeometry, plastic);
  back.position.z = -0.11;

  const band = mesh(
    new THREE.ExtrudeGeometry(
      smart
        ? superShape(0.66 + 0.106, 1.36 + 0.106, 3, 0.1)
        : superShape(0.7 + 0.082, 1.42 + 0.082, 5, 0.06),
      { depth: smart ? 0.04 : 0.024, bevelEnabled: false },
    ),
    chrome,
  );
  band.position.z = smart ? -0.02 : -0.012;

  const FACE = 0.18;
  const halfHeight = smart ? 0.68 : 0.71;

  // --- Zona de botones --------------------------------------------------
  const padWidth = smart ? 0.46 : 0.5;
  const padHeight = smart ? 0.98 : 1;
  const padY = smart ? -0.1 : -0.07;
  const padShape = smart
    ? superShape(padWidth, padHeight, 3.6, 0.1)
    : roundedRect(padWidth, padHeight, 0.1);
  const pad = mesh(
    new THREE.ExtrudeGeometry(padShape, {
      depth: 0.004,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.005,
      bevelSegments: 2,
    }),
    smart ? gloss : rubber,
  );
  pad.position.set(0, padY, FACE);

  const bezelShape = smart
    ? superShape(padWidth + 0.07, padHeight + 0.07, 3.6, 0.1)
    : roundedRect(padWidth + 0.07, padHeight + 0.07, 0.13);
  bezelShape.holes.push(new THREE.Path(padShape.getPoints(24)));
  const bezel = mesh(
    new THREE.ExtrudeGeometry(bezelShape, {
      depth: 0.008,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.006,
      bevelSegments: 3,
    }),
    chrome,
  );
  bezel.position.set(0, padY, FACE);

  const layout: { id: FobButtonId; height: number }[] = smart
    ? [
        { id: "lock", height: 0.25 },
        { id: "unlock", height: 0.25 },
        { id: "trunk", height: 0.25 },
      ]
    : [
        { id: "lock", height: 0.185 },
        { id: "unlock", height: 0.185 },
        { id: "trunk", height: 0.185 },
        { id: "remoteStart", height: 0.185 },
        { id: "panic", height: 0.15 },
      ];
  const gap = smart ? 0.03 : 0.014;
  const stack =
    layout.reduce((sum, b) => sum + b.height, 0) + gap * (layout.length - 1);
  const buttonWidth = smart ? 0.33 : 0.43;
  const baseZ = FACE + 0.021;

  const targets: THREE.Mesh[] = [];
  const buttons = new Map<
    FobButtonId,
    { mesh: THREE.Mesh; tap: number; hold: number; level: number }
  >();
  let cursor = padY + stack / 2;
  for (const item of layout) {
    const y = cursor - item.height / 2;
    cursor -= item.height + gap;
    const button = mesh(
      new THREE.ExtrudeGeometry(
        roundedRect(buttonWidth, item.height, smart ? 0.09 : 0.05),
        {
          depth: 0.008,
          bevelEnabled: true,
          bevelThickness: 0.012,
          bevelSize: 0.012,
          bevelSegments: 4,
        },
      ),
      item.id === "panic" ? redRubber : rubber,
    );
    button.position.set(0, y, baseZ);
    button.userData.button = item.id;

    const iconTexture = disposer.track(
      new THREE.CanvasTexture(drawIcon(item.id, "#f3f6f8")),
    );
    iconTexture.colorSpace = THREE.SRGBColorSpace;
    iconTexture.anisotropy = 4;
    const iconSize = Math.min(item.height * 0.72, 0.15);
    const icon = new THREE.Mesh(
      disposer.track(new THREE.PlaneGeometry(iconSize, iconSize)),
      disposer.track(
        new THREE.MeshBasicMaterial({
          map: iconTexture,
          transparent: true,
          depthWrite: false,
          toneMapped: false,
        }),
      ),
    );
    icon.position.z = 0.0215;
    button.add(icon);

    targets.push(button);
    buttons.set(item.id, { mesh: button, tap: 0, hold: 0, level: 0 });
  }

  // --- LED ---------------------------------------------------------------
  const led = mesh(
    new THREE.CapsuleGeometry(0.011, 0.05, 4, 10),
    ledMaterial,
  );
  led.rotation.z = Math.PI / 2;
  led.position.set(0, halfHeight - (smart ? 0.14 : 0.1), FACE + 0.002);
  led.castShadow = false;
  const ledGlow = glowSprite(disposer, glow, COLORS.turq, 0.34);
  ledGlow.position.copy(led.position);
  ledGlow.position.z += 0.02;
  body.add(ledGlow);

  // --- Base: argolla (control) o tapa cromada (llave inteligente) -------
  if (smart) {
    const cap = mesh(
      new THREE.ExtrudeGeometry(roundedRect(0.3, 0.1, 0.045), {
        depth: 0.12,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.012,
        bevelSegments: 3,
      }),
      chrome,
    );
    cap.position.set(0, -halfHeight - 0.02, -0.06);
  } else {
    const lugShape = roundedRect(0.26, 0.2, 0.07);
    const lugHole = roundedRect(0.14, 0.08, 0.035);
    lugShape.holes.push(
      new THREE.Path(
        lugHole.getPoints(8).map((p) => new THREE.Vector2(p.x, p.y - 0.035)),
      ),
    );
    const lug = mesh(
      new THREE.ExtrudeGeometry(lugShape, {
        depth: 0.05,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.01,
        bevelSegments: 3,
      }),
      chrome,
    );
    lug.position.set(0, -halfHeight - 0.06, -0.025);
    const ring = mesh(new THREE.TorusGeometry(0.2, 0.011, 10, 56), chrome);
    ring.position.set(0.02, -halfHeight - 0.3, 0);
    ring.rotation.set(0.25, 1.15, 0);
  }

  // --- Reverso -------------------------------------------------------------
  const plate = mesh(
    new THREE.ExtrudeGeometry(roundedRect(0.42, 0.54, 0.07), {
      depth: 0.002,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
    }),
    rubber,
  );
  plate.rotation.y = Math.PI;
  plate.position.set(0, 0.08, -FACE);
  const labelTexture = disposer.track(new THREE.CanvasTexture(drawBackLabel()));
  labelTexture.colorSpace = THREE.SRGBColorSpace;
  const label = new THREE.Mesh(
    disposer.track(new THREE.PlaneGeometry(0.36, 0.45)),
    disposer.track(
      new THREE.MeshBasicMaterial({
        map: labelTexture,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      }),
    ),
  );
  label.rotation.y = Math.PI;
  label.position.set(0, 0.08, -FACE - 0.0075);
  body.add(label);
  const screw = mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.008, 20), chrome);
  screw.rotation.x = Math.PI / 2;
  screw.position.set(0, -0.42, -FACE - 0.002);

  const tip = new THREE.Object3D();
  tip.position.set(0, halfHeight + 0.06, 0);
  body.add(tip);

  let ledLevel = 0;
  let ledShown = 0;

  return {
    variant,
    group,
    body,
    targets,
    tip,
    buttonAnchor: (id) => buttons.get(id)?.mesh,
    tap(id) {
      const button = buttons.get(id);
      if (button) button.tap = 0.2;
    },
    hold(id, level) {
      for (const [key, button] of buttons) {
        button.hold = key === id ? level : 0;
      }
    },
    setLed(level) {
      ledLevel = level;
    },
    update(dt) {
      for (const button of buttons.values()) {
        button.tap = Math.max(0, button.tap - dt);
        const target = Math.max(button.hold, button.tap > 0 ? 1 : 0);
        button.level = damp(button.level, target, 28, dt);
        button.mesh.position.z = baseZ - button.level * PRESS_DEPTH;
      }
      ledShown = damp(ledShown, ledLevel, 22, dt);
      ledMaterial.emissiveIntensity = 0.15 + ledShown * 3.2;
      (ledGlow.material as THREE.SpriteMaterial).opacity = ledShown * 0.85;
    },
  };
}
