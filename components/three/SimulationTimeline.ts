import type { FobButtonId } from "./RemoteControllerModel";
import type { NodeId, WireId } from "./VehicleModel";
import {
  type ActionId,
  LAST_STAGE,
  type SimState,
  type VehicleState,
  stageInfo,
} from "./simulationStates";

/**
 * Coreografía de la simulación: dado el estado y el tiempo transcurrido en
 * la etapa, describe qué debe verse. Es una función pura —sin Three.js— para
 * que pausar, saltar de etapa o repetir nunca deje efectos a medias.
 */

export type ShotId = "fob" | "wide" | "exchange" | "xray" | "car" | "dash";

export type LabelId =
  | "button"
  | "led"
  | "signal"
  | "antenna"
  | "receiver"
  | "bcm"
  | "security"
  | "actuator"
  | "latch"
  | "lights"
  | "ecu"
  | "engine"
  | "immo"
  | "start"
  | "cluster"
  | "zone"
  | "lf"
  | "request"
  | "response"
  | "key"
  | "handle";

export const LABEL_TEXT: Record<LabelId, string> = {
  button: "Botón presionado",
  led: "LED indicador",
  signal: "Señal de radio",
  antenna: "Antena receptora",
  receiver: "Módulo de recepción",
  bcm: "BCM",
  security: "Sistema de seguridad",
  actuator: "Actuador de seguro",
  latch: "Pestillo de cajuela",
  lights: "Luces",
  ecu: "ECU",
  engine: "Motor",
  immo: "Inmovilizador",
  start: "START / STOP",
  cluster: "Tablero",
  zone: "Zona de detección",
  lf: "Antena de baja frecuencia",
  request: "Solicitud del vehículo",
  response: "Respuesta de la llave",
  key: "Llave reconocida",
  handle: "Manija con sensor",
};

export type Frame = {
  shot: ShotId;
  /** Smart Key: 0 = lejos del vehículo, 1 = dentro de la zona. */
  approach: number;
  hold: { button: FobButtonId | null; level: number };
  led: number;
  /** Destello en la punta del control antes de transmitir. */
  charge: number;
  waves: number;
  lowFrequency: number;
  response: number;
  ground: number;
  zone: number;
  xray: number;
  door: number;
  trunk: number;
  unlocked: number;
  head: number;
  tail: number;
  engine: number;
  shield: number;
  shieldOk: number;
  handle: number;
  nodes: Partial<Record<NodeId, number>>;
  wires: Partial<Record<WireId, number>>;
  pulses: { wire: WireId; u: number }[];
  /** Pulso por el aire de la llave a la antena (0–1) o null. */
  airPulse: number | null;
  labels: LabelId[];
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const span = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
/** 0 antes de `a`; sube y se queda en 1. */
const since = (t: number, a: number, rise = 0.3) => span(t, a, a + rise);
const during = (t: number, a: number, b: number) => (t >= a && t < b ? 1 : 0);
const ease = (u: number) => u * u * (3 - 2 * u);

export const BUTTON_FOR: Partial<Record<ActionId, FobButtonId>> = {
  unlock: "unlock",
  lock: "lock",
  trunk: "trunk",
  panic: "panic",
  remoteStart: "remoteStart",
};

const ACTUATOR_WIRES: WireId[] = [
  "bcmActDF",
  "bcmActDR",
  "bcmActPF",
  "bcmActPR",
];
const ACTUATORS: NodeId[] = ["actDF", "actDR", "actPF", "actPR"];

function blank(): Frame {
  return {
    shot: "wide",
    approach: 0,
    hold: { button: null, level: 0 },
    led: 0,
    charge: 0,
    waves: 0,
    lowFrequency: 0,
    response: 0,
    ground: 0,
    zone: 0,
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
    nodes: {},
    wires: {},
    pulses: [],
    airPulse: null,
    labels: [],
  };
}

/** Momento (s) dentro de la etapa final en que cambia el estado del auto. */
export function actionCue(action: ActionId) {
  switch (action) {
    case "trunk":
      return 1.25;
    case "panic":
      return 1.0;
    case "remoteStart":
      return 3.1;
    case "smartUnlock":
      return 1.75;
    case "smartEnter":
      return 1.4;
    case "smartStart":
      return 5.4;
    default:
      return 1.05;
  }
}

export function timeline(sim: SimState, tIn: number, time: number): Frame {
  const f = blank();
  const { mode, action, stage, status } = sim;
  const duration = stageInfo(mode, action, stage).duration;
  const t = Math.min(tIn, duration);
  const smart = mode === "smart";
  const resting = status === "idle" || status === "done";

  // Estado del vehículo que debe verse en este instante.
  const cue = actionCue(action);
  const acting = !resting && stage === LAST_STAGE;
  const car: VehicleState =
    acting && t < cue ? sim.vehicleBefore : sim.vehicle;

  const pulse = (wire: WireId, a: number, b: number) => {
    if (t >= a && t <= b) f.pulses.push({ wire, u: ease(span(t, a, b)) });
    f.wires[wire] = Math.max(f.wires[wire] ?? 0, since(t, a, 0.2) * 0.9);
  };
  const node = (id: NodeId, level: number) => {
    f.nodes[id] = Math.max(f.nodes[id] ?? 0, level);
  };
  const label = (id: LabelId, visible: number | boolean) => {
    if (visible === true || (typeof visible === "number" && visible > 0.5)) {
      f.labels.push(id);
    }
  };
  const blink = (a: number, b: number) => during(t, a, b);

  let flash = 0;

  if (resting) {
    f.shot = status === "idle" && !smart ? "fob" : "wide";
    f.approach = smart && status === "done" ? 1 : 0;
    f.zone = smart ? 0.45 : 0;
    f.ground = smart && status === "idle" ? 0.5 : 0;
  } else if (!smart) {
    const button = BUTTON_FOR[action] ?? "unlock";
    if (stage === 0) {
      f.shot = "fob";
      f.hold = {
        button,
        level: Math.min(span(t, 0.05, 0.14), 1 - span(t, 0.5, 0.62)),
      };
      f.led = t > 0.12 ? 0.55 + 0.45 * Math.sign(Math.sin(t * 16)) : 0;
      f.charge = span(t, 1.2, 2.3);
      label("button", since(t, 0.15));
      label("led", since(t, 0.6));
    } else if (stage === 1) {
      f.shot = "wide";
      f.led = 0.55 + 0.45 * Math.sign(Math.sin(time * 16));
      f.charge = 1;
      f.waves = since(t, 0.1, 0.5);
      node("antenna", since(t, 1.7, 0.5));
      label("signal", since(t, 0.5));
      label("antenna", since(t, 1.7));
    } else if (stage === 2) {
      f.shot = "xray";
      f.xray = 1;
      f.waves = (1 - span(t, 0.2, 1.3)) * 0.5;
      node("antenna", 1);
      pulse("antRx", 0.3, 1.1);
      node("receiver", since(t, 1.0));
      pulse("rxBcm", 1.3, 2.3);
      const verifying = since(t, 2.2);
      node("bcm", verifying * (0.7 + 0.3 * Math.sin(time * 9)));
      f.shield = since(t, 2.3);
      f.shieldOk = since(t, 3.5);
      if (action === "remoteStart") {
        node("immo", since(t, 2.7));
        label("immo", since(t, 2.7));
      }
      label("antenna", true);
      label("receiver", since(t, 1.0));
      label("bcm", since(t, 2.2));
    } else {
      f.shot = "car";
      f.xray = 0.62;
      node("bcm", 0.75);
      label("bcm", true);
      if (action === "unlock" || action === "lock") {
        for (const wire of ACTUATOR_WIRES) pulse(wire, 0.25, 1.05);
        for (const id of ACTUATORS) node(id, since(t, 0.95) * 0.9);
        flash =
          action === "unlock"
            ? Math.max(blink(1.05, 1.32), blink(1.6, 1.87))
            : blink(1.05, 1.7);
        label("actuator", since(t, 0.9));
        label("lights", since(t, 1.05));
      } else if (action === "trunk") {
        pulse("bcmLatch", 0.25, 1.2);
        node("latch", since(t, 1.1));
        flash = blink(1.25, 1.55);
        label("latch", since(t, 1.0));
      } else if (action === "panic") {
        pulse("bcmHead", 0.25, 1.0);
        pulse("bcmTail", 0.25, 1.0);
        label("lights", since(t, 0.9));
      } else {
        // Encendido remoto.
        pulse("bcmEcu", 0.3, 1.2);
        node("ecu", since(t, 1.2));
        flash = blink(1.3, 1.6);
        node("cluster", since(t, 1.9));
        pulse("ecuEngine", 2.2, 3.0);
        node("engine", since(t, 3.0) * 0.6);
        label("ecu", since(t, 1.2));
        label("engine", since(t, 3.0));
      }
    }
  } else {
    // ---------------- Smart Key ----------------
    if (stage === 0) {
      f.shot = "wide";
      f.approach = ease(span(t, 0.3, 2.6));
      f.ground = 1;
      f.zone = 0.5 + since(t, 2.3) * 0.5;
      node("lfDoor", 0.55 + 0.25 * Math.sin(time * 5));
      node("lfCabin", 0.4);
      f.handle = since(t, 2.4) * 0.8;
      f.led = t > 2.4 ? 0.55 + 0.45 * Math.sign(Math.sin(t * 14)) : 0;
      label("zone", since(t, 0.5));
      label("lf", since(t, 1.3));
    } else if (stage === 1) {
      f.shot = "exchange";
      f.approach = 1;
      f.zone = 0.7;
      f.xray = 0.22;
      const request = Math.min(since(t, 0.2), 1 - span(t, 2.2, 2.7));
      f.lowFrequency = Math.max(request, since(t, 0.2) * 0.4);
      f.response = since(t, 1.7, 0.5);
      f.led = t > 1.5 ? 0.55 + 0.45 * Math.sign(Math.sin(time * 14)) : 0;
      node("lfDoor", 0.9);
      node("antenna", since(t, 2.6));
      label("request", since(t, 0.5));
      label("response", since(t, 1.9));
    } else if (stage === 2) {
      f.shot = "xray";
      f.approach = 1;
      f.xray = 1;
      f.response = (1 - span(t, 0.1, 0.9)) * 0.6;
      f.airPulse = t >= 0.2 && t <= 1.0 ? ease(span(t, 0.2, 1.0)) : null;
      node("antenna", since(t, 0.9));
      pulse("antRx", 1.0, 1.5);
      node("receiver", since(t, 1.4));
      pulse("rxBcm", 1.5, 2.3);
      const verifying = since(t, 2.2);
      node("bcm", verifying * (0.7 + 0.3 * Math.sin(time * 9)));
      f.shield = since(t, 2.2);
      f.shieldOk = since(t, 3.0);
      label("receiver", since(t, 1.3));
      label("security", since(t, 2.2));
      label("key", since(t, 3.0));
    } else {
      f.approach = 1;
      node("bcm", 0.7);
      if (action === "smartStart") {
        f.shot = "dash";
        f.xray = 0.9;
        const pressed = since(t, 0.3);
        node(
          "start",
          t < cue ? pressed * (0.65 + 0.35 * Math.sin(time * 7)) : 1,
        );
        pulse("startImmo", 0.8, 1.6);
        node("immo", since(t, 1.6));
        pulse("immoEcu", 2.6, 3.6);
        node("ecu", since(t, 3.6));
        node("cluster", since(t, 4.2));
        pulse("ecuEngine", 4.4, 5.2);
        label("start", pressed);
        label("immo", since(t, 1.6));
        label("ecu", since(t, 3.6));
        label("cluster", since(t, 4.2));
      } else {
        f.shot = "car";
        f.xray = action === "smartEnter" ? 0.4 : 0.6;
        const enter = action === "smartEnter";
        const touch = enter ? 0.15 : 0.3;
        f.handle = Math.min(since(t, touch, 0.2), 1 - span(t, cue, cue + 0.6));
        node("lfDoor", f.handle);
        pulse("lfBcm", touch + 0.1, touch + 0.6);
        for (const wire of ACTUATOR_WIRES) pulse(wire, touch + 0.6, cue - 0.05);
        for (const id of ACTUATORS) node(id, since(t, cue - 0.1) * 0.9);
        flash = Math.max(blink(cue, cue + 0.27), blink(cue + 0.55, cue + 0.82));
        label("handle", since(t, touch));
        label("actuator", since(t, cue - 0.2));
      }
    }
  }

  // Estado persistente del vehículo.
  f.unlocked = car.locked ? 0 : 1;
  f.trunk = car.trunkOpen ? 1 : 0;
  // La puerta se abre un instante después de liberar los seguros.
  f.door =
    car.doorOpen && (!acting || action !== "smartEnter" || t > cue + 0.7)
      ? 1
      : 0;
  f.engine = car.engineOn ? 1 : 0;
  if (car.engineOn) {
    node("cluster", 0.8);
    if (f.xray > 0.1) label("engine", true);
  }
  const hazard = car.panic && Math.sin(time * Math.PI * 3.2) > 0 ? 1 : 0;
  const running = car.engineOn ? 0.5 : 0;
  f.head = Math.max(running, flash, hazard);
  f.tail = Math.max(running * 0.8, flash, hazard);

  return f;
}
