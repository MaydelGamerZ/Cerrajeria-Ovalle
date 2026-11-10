import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  type Fob,
  type FobButtonId,
  createFob,
} from "./RemoteControllerModel";
import { SceneCamera, type Shot } from "./SceneCamera";
import {
  GroundPulse,
  ParticleStream,
  PulsePool,
  WaveTrain,
  arcPoint,
} from "./SignalEffects";
import {
  BUTTON_FOR,
  LABEL_TEXT,
  type LabelId,
  type ShotId,
  timeline,
} from "./SimulationTimeline";
import { type NodeId, type WireId, createVehicle } from "./VehicleModel";
import {
  COLORS,
  Disposer,
  damp,
  glowSprite,
  glowTexture,
  grainTexture,
  isModestDevice,
} from "./sceneKit";
import { type SimState, stageInfo } from "./simulationStates";

/**
 * Escena única de la simulación (un solo lienzo WebGL para control,
 * automóvil y señales). No decide nada: dibuja lo que indica la máquina de
 * estados a través de `timeline()`.
 */

export type SceneOptions = {
  reducedMotion: boolean;
  onPress: (button: FobButtonId) => void;
  onReady: () => void;
  onLost: () => void;
};

export type SceneApi = {
  setSim: (sim: SimState) => void;
  zoom: (direction: 1 | -1) => void;
  reset: () => void;
  flip: () => void;
  dispose: () => void;
};

type Layout = {
  fobRest: THREE.Vector3;
  smartFar: THREE.Vector3;
  smartNear: THREE.Vector3;
  fobScale: number;
  shots: Record<Exclude<ShotId, "fob">, Shot>;
  fobShot: { offset: THREE.Vector3; radius: number; direction: THREE.Vector3 };
};

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

function layoutFor(aspect: number): Layout {
  if (aspect < 0.9) {
    // Teléfono en vertical: el control queda al frente y abajo del auto.
    return {
      fobRest: V(2.15, 0.62, -2.2),
      smartFar: V(3.0, 0.62, -2.9),
      smartNear: V(1.55, 0.72, -1.75),
      fobScale: 0.78,
      fobShot: {
        offset: V(-0.5, 0.42, 0.5),
        radius: 1.55,
        direction: V(1, 0.5, -0.9),
      },
      shots: {
        wide: { center: V(0.75, 0.62, -0.75), radius: 2.85, direction: V(1, 0.62, -0.8) },
        exchange: { center: V(0.9, 0.72, -0.9), radius: 2.3, direction: V(1, 0.6, -0.9) },
        xray: { center: V(-0.1, 0.78, 0), radius: 2.3, direction: V(0.85, 0.7, -1) },
        car: { center: V(-0.05, 0.72, 0), radius: 2.4, direction: V(1, 0.5, -0.85) },
        dash: { center: V(0.72, 0.86, -0.2), radius: 0.95, direction: V(-0.55, 0.5, -1) },
      },
    };
  }
  const wideR = aspect < 1.25 ? 3.0 : 3.25;
  return {
    fobRest: V(3.0, 1.12, -1.75),
    smartFar: V(3.55, 1.12, -2.1),
    smartNear: V(1.75, 1.05, -1.9),
    fobScale: 0.92,
    fobShot: {
      offset: V(-1.0, -0.12, 0.7),
      radius: 1.75,
      direction: V(0.5, 0.16, -1),
    },
    shots: {
      wide: { center: V(1.15, 0.78, -0.6), radius: wideR, direction: V(0.2, 0.3, -1) },
      exchange: { center: V(0.95, 0.85, -0.9), radius: 2.45, direction: V(0.3, 0.3, -1) },
      xray: { center: V(-0.1, 0.78, 0), radius: 2.3, direction: V(0.3, 0.5, -1) },
      car: { center: V(-0.05, 0.72, 0), radius: 2.5, direction: V(0.5, 0.32, -1) },
      dash: { center: V(0.72, 0.86, -0.2), radius: 0.9, direction: V(-0.75, 0.42, -1) },
    },
  };
}

function groundTexture(disposer: Disposer) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(64,120,170,0.34)");
    g.addColorStop(0.45, "rgba(30,70,110,0.14)");
    g.addColorStop(1, "rgba(10,30,60,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  return disposer.track(new THREE.CanvasTexture(canvas));
}

function shadowTexture(disposer: Disposer) {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(0,0,0,0.6)");
    g.addColorStop(0.6, "rgba(0,0,0,0.26)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  return disposer.track(new THREE.CanvasTexture(canvas));
}

export function createRemoteScene(
  host: HTMLElement,
  labelHost: HTMLElement,
  options: SceneOptions,
): SceneApi {
  const disposer = new Disposer();
  const modest = isModestDevice();
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const detail = modest ? "low" : "high";
  let pixelCap = modest || coarse ? 1.5 : 2;

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, pixelCap));
  let shadows = !modest;
  renderer.shadowMap.enabled = shadows;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const canvas = renderer.domElement;
  canvas.className = "tx-canvas";
  canvas.setAttribute("aria-hidden", "true");
  host.appendChild(canvas);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.85;
  room.dispose();
  pmrem.dispose();

  const key = new THREE.DirectionalLight(0xffffff, 2.1);
  key.position.set(3.5, 7, -5.5);
  key.castShadow = shadows;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -5;
  key.shadow.camera.right = 5;
  key.shadow.camera.top = 5;
  key.shadow.camera.bottom = -5;
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 20;
  key.shadow.bias = -0.0004;
  key.shadow.radius = 5;
  const rimLight = new THREE.DirectionalLight(COLORS.turq, 1.1);
  rimLight.position.set(-5, 2.5, 4);
  const fill = new THREE.HemisphereLight(0x9fc4ff, 0x06101c, 0.5);
  scene.add(key, rimLight, fill);

  // Piso: halo de apoyo + receptor de sombras.
  const floorGlow = new THREE.Mesh(
    disposer.track(new THREE.PlaneGeometry(13, 13)),
    disposer.track(
      new THREE.MeshBasicMaterial({
        map: groundTexture(disposer),
        transparent: true,
        depthWrite: false,
      }),
    ),
  );
  floorGlow.rotation.x = -Math.PI / 2;
  floorGlow.position.set(0.6, 0.001, -0.5);
  scene.add(floorGlow);
  const shadowCatcher = new THREE.Mesh(
    disposer.track(new THREE.PlaneGeometry(16, 16)),
    disposer.track(new THREE.ShadowMaterial({ opacity: 0.42 })),
  );
  shadowCatcher.rotation.x = -Math.PI / 2;
  shadowCatcher.position.y = 0.002;
  shadowCatcher.receiveShadow = true;
  scene.add(shadowCatcher);
  const blobTexture = shadowTexture(disposer);
  const blobMaterial = disposer.track(
    new THREE.MeshBasicMaterial({
      map: blobTexture,
      transparent: true,
      depthWrite: false,
    }),
  );
  const blobGeometry = disposer.track(new THREE.PlaneGeometry(1, 1));
  const carBlob = new THREE.Mesh(blobGeometry, blobMaterial);
  carBlob.rotation.x = -Math.PI / 2;
  carBlob.scale.set(5.4, 2.6, 1);
  carBlob.position.y = 0.004;
  const fobBlob = new THREE.Mesh(blobGeometry, blobMaterial);
  fobBlob.rotation.x = -Math.PI / 2;
  fobBlob.scale.set(1.1, 1.1, 1);
  fobBlob.position.y = 0.005;
  scene.add(carBlob, fobBlob);

  const glow = glowTexture(disposer);
  const grain = grainTexture(disposer);
  const vehicle = createVehicle({ disposer, glow, detail });
  scene.add(vehicle.group);

  const fobs: Record<"remote" | "smart", Fob> = {
    remote: createFob("remote", { disposer, grain, glow }),
    smart: createFob("smart", { disposer, grain, glow }),
  };
  const fobScaleShown = { remote: 1, smart: 0 };
  scene.add(fobs.remote.group, fobs.smart.group);

  const waves = new WaveTrain(disposer, {
    color: COLORS.turq,
    count: modest ? 5 : 7,
    startSize: 0.12,
    endSize: 0.62,
    thickness: 0.07,
  });
  const lowFrequency = new WaveTrain(disposer, {
    color: COLORS.blue,
    count: 4,
    startSize: 0.2,
    endSize: 0.85,
    thickness: 0.035,
  });
  const response = new ParticleStream(
    disposer,
    glow,
    modest ? 26 : 44,
    COLORS.turqLight,
    0.11,
  );
  const ground = new GroundPulse(disposer, COLORS.blue, 2.5);
  const pulses = new PulsePool(disposer, glow, 12);
  const charge = glowSprite(disposer, glow, COLORS.turq, 0.6);
  scene.add(
    waves.group,
    lowFrequency.group,
    response.points,
    ground.group,
    pulses.group,
    charge,
  );

  // Etiquetas HTML ancladas a puntos 3D (texto nítido en cualquier pantalla).
  const labels = new Map<
    LabelId,
    { el: HTMLSpanElement; shown: number; x: number; y: number }
  >();
  for (const id of Object.keys(LABEL_TEXT) as LabelId[]) {
    const el = document.createElement("span");
    el.className = "tx-tag";
    el.textContent = LABEL_TEXT[id];
    labelHost.appendChild(el);
    labels.set(id, { el, shown: 0, x: 0, y: 0 });
  }

  const rig = new SceneCamera();
  let layout = layoutFor(1.6);
  let width = 1;
  let height = 1;

  let sim: SimState | null = null;
  let stageKey = "";
  let stageT = 0;
  let time = 0;
  let snapNext = true;

  const view = { yaw: 0, pitch: 0, flip: 0, lastTouch: -10 };
  const shownView = { yaw: 0, pitch: 0, flip: 0, face: 0 };
  const level = { waves: 0, lf: 0, response: 0, ground: 0, zone: 0, charge: 0 };
  let approach = 0;

  const fobPosition = V(0, 0, 0);
  const tipWorld = V(0, 0, 0);
  const antennaWorld = V(0, 0, 0);
  const handleWorld = V(0, 0, 0);
  const fobCenter = V(0, 0, 0);
  const tmp = V(0, 0, 0);
  const tmp2 = V(0, 0, 0);
  const fobShot: Shot = { center: V(0, 0, 0), radius: 1, direction: V(0, 0, -1) };

  const anchorFor = (id: LabelId, out: THREE.Vector3) => {
    if (!sim) return out;
    const fob = fobs[sim.mode];
    switch (id) {
      case "button": {
        const anchor = fob.buttonAnchor(BUTTON_FOR[sim.action] ?? "unlock");
        return anchor ? anchor.getWorldPosition(out) : out.copy(fobCenter);
      }
      case "led":
      case "key":
        return out.copy(tipWorld);
      case "signal":
      case "response":
        return arcPoint(tipWorld, antennaWorld, 0.8, 0.5, out);
      case "request":
        return arcPoint(handleWorld, fobCenter, 0.25, 0.5, out);
      case "antenna":
        return vehicle.anchors.roof.getWorldPosition(out);
      case "security":
        return vehicle.anchors.bcm.getWorldPosition(out);
      case "actuator":
        return vehicle.anchors.actDF.getWorldPosition(out);
      case "lights":
        return vehicle.anchors.head.getWorldPosition(out);
      case "lf":
        return vehicle.anchors.lfDoor.getWorldPosition(out);
      case "zone":
        return vehicle.anchors.zone.getWorldPosition(out);
      case "handle":
        return vehicle.anchors.handle.getWorldPosition(out);
      default:
        return vehicle.anchors[id].getWorldPosition(out);
    }
  };

  const updateLabels = (visible: LabelId[], dt: number) => {
    const max = width < 460 ? 2 : width < 760 ? 3 : 5;
    const allowed = new Set(visible.slice(-max));
    const placed: { x: number; y: number }[] = [];
    for (const [id, item] of labels) {
      const target = allowed.has(id) ? 1 : 0;
      item.shown = damp(item.shown, target, 10, dt);
      if (item.shown < 0.03) {
        if (item.el.style.opacity !== "0") item.el.style.opacity = "0";
        continue;
      }
      anchorFor(id, tmp).project(rig.camera);
      const inFront = tmp.z < 1;
      let x = (tmp.x * 0.5 + 0.5) * width;
      let y = (-tmp.y * 0.5 + 0.5) * height - 14;
      x = Math.min(width - 76, Math.max(76, x));
      y = Math.min(height - 22, Math.max(22, y));
      for (const other of placed) {
        if (Math.abs(other.x - x) < 150 && Math.abs(other.y - y) < 26) {
          y = other.y - 28;
        }
      }
      placed.push({ x, y });
      item.el.style.opacity = inFront ? String(item.shown) : "0";
      item.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
    }
  };

  const resize = () => {
    const rect = host.getBoundingClientRect();
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
    renderer.setSize(width, height, false);
    rig.setAspect(width / height);
    layout = layoutFor(width / height);
    snapNext = true;
    requestRender();
  };

  // ---------- Bucle de render ----------
  let raf = 0;
  let last = 0;
  let visible = false;
  let disposed = false;
  let slowFrames = 0;
  let sampled = 0;
  let ready = false;

  const tick = (now: number) => {
    raf = 0;
    if (disposed || !sim) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;

    // Calidad adaptativa: si el equipo no sostiene el ritmo, baja resolución
    // y luego sombras, sin tocar la lógica de la simulación.
    sampled += 1;
    if (dt > 0.03) slowFrames += 1;
    if (sampled >= 70) {
      if (slowFrames > 28) {
        if (pixelCap > 1) {
          pixelCap = Math.max(1, pixelCap - 0.25);
          renderer.setPixelRatio(Math.min(window.devicePixelRatio, pixelCap));
          renderer.setSize(width, height, false);
        } else if (shadows) {
          shadows = false;
          renderer.shadowMap.enabled = false;
          key.castShadow = false;
        }
      }
      sampled = 0;
      slowFrames = 0;
    }

    const frozen = sim.clock === "freeze";
    const duration = stageInfo(sim.mode, sim.action, sim.stage).duration;
    if (sim.clock === "end" || options.reducedMotion) stageT = duration;
    else if (!frozen) stageT = Math.min(duration, stageT + dt);
    if (!frozen) time += dt;

    const frame = timeline(sim, stageT, time);
    const snap = snapNext || options.reducedMotion;
    snapNext = false;

    // Control activo.
    const active = fobs[sim.mode];
    approach = snap ? frame.approach : damp(approach, frame.approach, 5, dt);
    if (sim.mode === "smart") {
      fobPosition.lerpVectors(layout.smartFar, layout.smartNear, approach);
    } else {
      fobPosition.copy(layout.fobRest);
    }
    const idle = now / 1000 - view.lastTouch > 2.5 && !options.reducedMotion;
    for (const mode of ["remote", "smart"] as const) {
      const fob = fobs[mode];
      const target = mode === sim.mode ? 1 : 0;
      fobScaleShown[mode] = snap
        ? target
        : damp(fobScaleShown[mode], target, 9, dt);
      fob.group.visible = fobScaleShown[mode] > 0.01;
      fob.group.scale.setScalar(layout.fobScale * fobScaleShown[mode]);
      fob.group.position.copy(fobPosition);
      if (!options.reducedMotion) {
        fob.group.position.y += Math.sin(time * 1.1) * 0.022;
      }
    }
    shownView.yaw = damp(shownView.yaw, view.yaw, 14, dt);
    shownView.pitch = damp(shownView.pitch, view.pitch, 14, dt);
    shownView.flip = damp(shownView.flip, view.flip, 7, dt);
    const face = Math.atan2(
      rig.camera.position.x - fobPosition.x,
      rig.camera.position.z - fobPosition.z,
    );
    shownView.face = snap ? face : damp(shownView.face, face, 6, dt);
    active.group.rotation.y = shownView.face;
    active.body.rotation.y =
      shownView.yaw +
      shownView.flip +
      (idle ? Math.sin(time * 0.55) * 0.22 : 0) +
      (1 - fobScaleShown[sim.mode]) * 1.6;
    active.body.rotation.x = -0.1 + shownView.pitch;
    active.hold(frame.hold.button, frame.hold.level);
    active.setLed(frame.led);
    fobs.remote.update(dt);
    fobs.smart.update(dt);
    active.group.updateMatrixWorld(true);
    active.tip.getWorldPosition(tipWorld);
    active.body.getWorldPosition(fobCenter);
    fobBlob.position.x = fobPosition.x;
    fobBlob.position.z = fobPosition.z;

    // Vehículo.
    const targets = vehicle.targets;
    targets.xray = frame.xray;
    targets.door = frame.door;
    targets.trunk = frame.trunk;
    targets.unlocked = frame.unlocked;
    targets.head = frame.head;
    targets.tail = frame.tail;
    targets.engine = frame.engine;
    targets.shield = frame.shield;
    targets.shieldOk = frame.shieldOk;
    targets.handle = frame.handle;
    for (const id of Object.keys(targets.nodes) as NodeId[]) {
      targets.nodes[id] = frame.nodes[id] ?? 0;
    }
    for (const id of Object.keys(targets.wires) as WireId[]) {
      targets.wires[id] = frame.wires[id] ?? 0;
    }

    // Cámara.
    let shot: Shot;
    if (frame.shot === "fob") {
      fobShot.center.copy(fobPosition).add(layout.fobShot.offset);
      fobShot.radius = layout.fobShot.radius;
      fobShot.direction.copy(layout.fobShot.direction);
      shot = fobShot;
    } else {
      shot = layout.shots[frame.shot];
    }
    rig.update(shot, dt, snap);
    vehicle.update(snap ? 1 : dt, time, rig.camera);
    vehicle.group.updateMatrixWorld(true);
    vehicle.anchors.roof.getWorldPosition(antennaWorld);
    vehicle.anchors.handle.getWorldPosition(handleWorld);

    // Señales.
    const k = snap ? 1 : 1 - Math.exp(-6 * dt);
    level.waves += (frame.waves - level.waves) * k;
    level.lf += (frame.lowFrequency - level.lf) * k;
    level.response += (frame.response - level.response) * k;
    level.ground += (frame.ground - level.ground) * k;
    level.zone += (frame.zone - level.zone) * k;
    level.charge += (frame.charge - level.charge) * k;
    waves.render(tipWorld, antennaWorld, 0.8, time * 0.42, level.waves);
    lowFrequency.render(handleWorld, fobCenter, 0.25, time * 0.2, level.lf);
    response.render(tipWorld, antennaWorld, 0.8, time * 0.85, level.response);
    vehicle.anchors.zone.getWorldPosition(ground.group.position);
    ground.group.position.y = 0.012;
    ground.render(time * 0.28, level.ground, level.zone);
    charge.position.copy(tipWorld);
    charge.material.opacity = level.charge * (0.6 + 0.25 * Math.sin(time * 9));

    pulses.begin();
    for (const pulse of frame.pulses) {
      vehicle.curves[pulse.wire].getPointAt(pulse.u, tmp2);
      tmp2.applyMatrix4(vehicle.group.matrixWorld);
      pulses.add(tmp2, COLORS.turqLight);
    }
    if (frame.airPulse !== null) {
      arcPoint(tipWorld, antennaWorld, 0.8, frame.airPulse, tmp2);
      pulses.add(tmp2, COLORS.turqLight, 0.5);
    }
    pulses.end();

    renderer.render(scene, rig.camera);
    updateLabels(frame.labels, snap ? 1 : dt);

    if (!ready) {
      ready = true;
      options.onReady();
    }
    if (visible) raf = requestAnimationFrame(tick);
  };

  const requestRender = () => {
    if (!raf && !disposed && sim) {
      last = 0;
      raf = requestAnimationFrame(tick);
    }
  };

  // ---------- Interacción ----------
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let down: { x: number; y: number; id: number; moved: boolean } | null = null;

  const pick = (event: PointerEvent) => {
    if (!sim) return null;
    const rect = canvas.getBoundingClientRect();
    pointer.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1,
    );
    raycaster.setFromCamera(pointer, rig.camera);
    const fob = fobs[sim.mode];
    const hit = raycaster.intersectObjects(fob.targets, false)[0];
    if (hit) return hit.object.userData.button as FobButtonId;
    // En pantallas táctiles, tocar el cuerpo de la llave inteligente también
    // inicia la demostración.
    if (
      sim.mode === "smart" &&
      raycaster.intersectObject(fob.body, true).length > 0
    ) {
      return "unlock" as FobButtonId;
    }
    return null;
  };

  const onDown = (event: PointerEvent) => {
    down = {
      x: event.clientX,
      y: event.clientY,
      id: event.pointerId,
      moved: false,
    };
    view.lastTouch = performance.now() / 1000;
  };
  const onMove = (event: PointerEvent) => {
    if (!down || down.id !== event.pointerId) {
      if (event.pointerType === "mouse") {
        canvas.style.cursor = pick(event) ? "pointer" : "grab";
      }
      return;
    }
    const dx = event.clientX - down.x;
    const dy = event.clientY - down.y;
    if (!down.moved && Math.abs(dx) < 5 && Math.abs(dy) < 5) return;
    if (!down.moved) {
      down.moved = true;
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        // El navegador ya tomó el gesto (desplazamiento vertical).
      }
    }
    down.x = event.clientX;
    down.y = event.clientY;
    view.lastTouch = performance.now() / 1000;
    const onCar = rigShot === "xray" || rigShot === "car" || rigShot === "dash";
    if (onCar) {
      rig.orbit = Math.min(0.75, Math.max(-0.75, rig.orbit - dx * 0.006));
    } else {
      view.yaw += dx * 0.011;
      view.pitch = Math.min(0.5, Math.max(-0.5, view.pitch + dy * 0.006));
    }
    requestRender();
  };
  const onUp = (event: PointerEvent) => {
    if (!down || down.id !== event.pointerId) return;
    const wasDrag = down.moved;
    down = null;
    if (wasDrag) return;
    const button = pick(event);
    if (button && sim) {
      fobs[sim.mode].tap(button);
      options.onPress(button);
    }
  };
  const onCancel = () => {
    down = null;
  };
  const onWheel = (event: WheelEvent) => {
    // Sólo con Ctrl/⌘ para no secuestrar el desplazamiento de la página.
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    api.zoom(event.deltaY < 0 ? 1 : -1);
  };
  const onLost = (event: Event) => {
    event.preventDefault();
    options.onLost();
  };
  let rigShot: ShotId = "fob";

  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onCancel);
  canvas.addEventListener("wheel", onWheel, { passive: false });
  canvas.addEventListener("webglcontextlost", onLost);

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  const viewObserver = new IntersectionObserver(
    (entries) => {
      visible =
        entries.some((entry) => entry.isIntersecting) &&
        document.visibilityState === "visible";
      if (visible) requestRender();
    },
    { rootMargin: "80px 0px" },
  );
  viewObserver.observe(host);
  const onVisibility = () => {
    if (document.visibilityState !== "visible") {
      visible = false;
    } else {
      const rect = host.getBoundingClientRect();
      visible = rect.bottom > -80 && rect.top < window.innerHeight + 80;
      if (visible) requestRender();
    }
  };
  document.addEventListener("visibilitychange", onVisibility);

  const api: SceneApi = {
    setSim(next) {
      const nextKey = `${next.runId}:${next.stage}`;
      if (nextKey !== stageKey) {
        stageKey = nextKey;
        stageT = 0;
      }
      if (sim && sim.mode !== next.mode) {
        view.yaw = 0;
        view.pitch = 0;
        view.flip = 0;
        rig.orbit = 0;
      }
      const first = !sim;
      sim = next;
      rigShot = timeline(next, stageT, time).shot;
      if (rigShot === "fob" || rigShot === "wide" || rigShot === "exchange") {
        rig.orbit = 0;
      }
      if (first) resize();
      requestRender();
    },
    zoom(direction) {
      rig.dolly = Math.min(
        1.45,
        Math.max(0.62, rig.dolly * (direction > 0 ? 0.86 : 1.16)),
      );
      requestRender();
    },
    reset() {
      view.yaw = 0;
      view.pitch = 0;
      view.flip = 0;
      rig.orbit = 0;
      rig.dolly = 1;
      requestRender();
    },
    flip() {
      view.flip = view.flip === 0 ? Math.PI : 0;
      view.lastTouch = performance.now() / 1000;
      requestRender();
    },
    dispose() {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      viewObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onCancel);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("webglcontextlost", onLost);
      for (const { el } of labels.values()) el.remove();
      labels.clear();
      disposer.dispose();
      environment.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };

  return api;
}
