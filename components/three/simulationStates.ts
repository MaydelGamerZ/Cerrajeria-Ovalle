/**
 * Máquina de estados de la simulación educativa "control ↔ automóvil".
 *
 * Es lógica pura (sin Three.js ni React) para poder probarla y para que la
 * versión sin WebGL use exactamente el mismo comportamiento. La escena 3D
 * sólo lee el estado; nunca decide transiciones.
 *
 * La simulación es conceptual: no implementa protocolos reales ni ningún
 * mecanismo para interceptar, reproducir o clonar señales.
 */

export type Mode = "remote" | "smart";

export type ActionId =
  | "unlock"
  | "lock"
  | "trunk"
  | "panic"
  | "remoteStart"
  | "smartUnlock"
  | "smartEnter"
  | "smartStart";

export type Status = "idle" | "running" | "paused" | "done";

/**
 * Cómo debe comportarse el reloj de la escena en la etapa actual:
 * - "run": la animación de la etapa avanza.
 * - "freeze": se detiene donde está (pausa).
 * - "end": muestra la etapa ya completa (al navegar por pasos en pausa).
 */
export type Clock = "run" | "freeze" | "end";

export type VehicleState = {
  locked: boolean;
  trunkOpen: boolean;
  doorOpen: boolean;
  engineOn: boolean;
  panic: boolean;
};

export type SimState = {
  mode: Mode;
  action: ActionId;
  stage: number;
  status: Status;
  clock: Clock;
  /** Cambia en cada reinicio de secuencia; invalida temporizadores viejos. */
  runId: number;
  vehicle: VehicleState;
  /** Estado del vehículo antes de la acción en curso (para retroceder). */
  vehicleBefore: VehicleState;
};

export type SimEvent =
  | { type: "PRESS"; action: ActionId }
  | { type: "START" }
  | { type: "PAUSE" }
  | { type: "RESUME" }
  | { type: "NEXT" }
  | { type: "PREV" }
  | { type: "RESET" }
  | { type: "SET_MODE"; mode: Mode }
  | { type: "STAGE_ELAPSED"; runId: number; stage: number };

export const STAGE_COUNT = 4;
export const LAST_STAGE = STAGE_COUNT - 1;

export const INITIAL_VEHICLE: VehicleState = {
  locked: true,
  trunkOpen: false,
  doorOpen: false,
  engineOn: false,
  panic: false,
};

export const MODES: { id: Mode; label: string; hint: string }[] = [
  {
    id: "remote",
    label: "Control remoto",
    hint: "Tú presionas un botón y el control envía la solicitud.",
  },
  {
    id: "smart",
    label: "Smart Key",
    hint: "El vehículo detecta la llave cuando está cerca; no hace falta presionar.",
  },
];

export type ActionInfo = {
  id: ActionId;
  mode: Mode;
  label: string;
  /** Texto corto del botón alternativo (accesible) al botón 3D. */
  cta: string;
  /** Aviso de equipamiento; sólo cuando la función no es general. */
  requires?: string;
};

export const ACTIONS: ActionInfo[] = [
  { id: "unlock", mode: "remote", label: "Abrir", cta: "Abrir" },
  { id: "lock", mode: "remote", label: "Cerrar", cta: "Cerrar" },
  { id: "trunk", mode: "remote", label: "Cajuela", cta: "Cajuela" },
  { id: "panic", mode: "remote", label: "Alarma", cta: "Alarma" },
  {
    id: "remoteStart",
    mode: "remote",
    label: "Encendido remoto",
    cta: "Encendido remoto",
    requires: "Sólo en vehículos compatibles y equipados para ello",
  },
  {
    id: "smartUnlock",
    mode: "smart",
    label: "Desbloquear vehículo",
    cta: "Desbloquear",
  },
  {
    id: "smartEnter",
    mode: "smart",
    label: "Entrar al automóvil",
    cta: "Entrar",
  },
  {
    id: "smartStart",
    mode: "smart",
    label: "Presionar START / STOP",
    cta: "START / STOP",
    requires: "Vehículo ilustrativo con botón de encendido",
  },
];

export const actionsFor = (mode: Mode) =>
  ACTIONS.filter((a) => a.mode === mode);

export const defaultAction = (mode: Mode): ActionId =>
  mode === "remote" ? "unlock" : "smartUnlock";

export const actionInfo = (id: ActionId) =>
  ACTIONS.find((a) => a.id === id) ?? ACTIONS[0];

export type StageInfo = {
  /** "01", "02"… */
  code: string;
  title: string;
  text: string;
  /** Aclaración técnica (alcance, variaciones entre fabricantes). */
  note?: string;
  /** Segundos que dura la animación de la etapa. */
  duration: number;
  /** Componentes que la escena resalta y etiqueta. */
  parts: string[];
};

const REMOTE_STAGES: StageInfo[] = [
  {
    code: "01",
    title: "Activación del control",
    text: "Al presionar un botón, el circuito electrónico del control prepara una señal inalámbrica para solicitar una acción al vehículo.",
    duration: 2.6,
    parts: ["Botón", "Circuito", "LED"],
  },
  {
    code: "02",
    title: "Transmisión inalámbrica",
    text: "El control transmite una señal de radio que contiene la información necesaria para que el vehículo reconozca la solicitud.",
    note: "Algunos sistemas trabajan alrededor de 433/434 MHz, pero la frecuencia y el protocolo dependen del fabricante, el mercado y el vehículo.",
    duration: 3.6,
    parts: ["Señal de radio", "Antena receptora"],
  },
  {
    code: "03",
    title: "Verificación electrónica",
    text: "El vehículo recibe la señal y verifica que corresponda a un control autorizado. Según el sistema, pueden emplearse mecanismos como códigos variables o procedimientos criptográficos.",
    note: "Representación conceptual: cada fabricante organiza estos módulos de forma distinta.",
    duration: 4.4,
    parts: ["Antena receptora", "Módulo de recepción", "BCM"],
  },
  {
    code: "04",
    title: "Acción ejecutada",
    text: "Una vez validada la solicitud, el módulo electrónico ordena la acción correspondiente a los actuadores o sistemas asociados.",
    duration: 4.6,
    parts: ["BCM", "Actuadores"],
  },
];

const SMART_STAGES: StageInfo[] = [
  {
    code: "01",
    title: "Proximidad",
    text: "En los vehículos compatibles, el sistema de acceso inteligente puede detectar e identificar una llave autorizada cuando está dentro de su zona de funcionamiento.",
    duration: 3.4,
    parts: ["Zona de detección", "Antenas del vehículo"],
  },
  {
    code: "02",
    title: "Intercambio de información",
    text: "El vehículo y la llave intercambian información para verificar la autorización antes de permitir determinadas funciones.",
    note: "Según el fabricante, estos sistemas pueden combinar comunicaciones de baja frecuencia, radiofrecuencia y otros mecanismos.",
    duration: 4,
    parts: ["Vehículo → llave", "Llave → vehículo"],
  },
  {
    code: "03",
    title: "Autenticación",
    text: "El sistema de seguridad valida electrónicamente la respuesta de la llave. Sólo entonces la considera reconocida.",
    note: "El comportamiento exacto depende de cada automóvil.",
    duration: 3.8,
    parts: ["Módulo receptor", "Sistema de seguridad"],
  },
  {
    code: "04",
    title: "Acceso o arranque",
    text: "Con la llave reconocida, el vehículo puede permitir el acceso o, si se cumplen las condiciones de seguridad del sistema, autorizar el arranque.",
    duration: 5,
    parts: ["Manijas", "Inmovilizador", "ECU"],
  },
];

/** La solicitud de encendido remoto se valida de forma distinta. */
const REMOTE_START_OVERRIDES: Partial<Record<number, Partial<StageInfo>>> = {
  2: {
    text: "El vehículo valida que la solicitud provenga de un control autorizado y que se cumplan las condiciones necesarias para encender el motor sin conductor.",
    note: "Las condiciones (puertas cerradas, palanca en posición segura, cofre cerrado, entre otras) las define cada fabricante.",
    parts: ["Módulo de recepción", "BCM", "Inmovilizador"],
  },
  3: {
    text: "Si todo se cumple, el vehículo enciende luces y tablero y arranca el motor. Es una función independiente del botón START/STOP del interior.",
    note: "Disponible únicamente en vehículos compatibles y equipados para ello. Ningún control enciende remotamente un vehículo que no lo admite.",
    duration: 5.6,
    parts: ["ECU", "Motor"],
  },
};

const SMART_START_OVERRIDES: Partial<Record<number, Partial<StageInfo>>> = {
  3: {
    text: "Cuando se cumplen las condiciones de seguridad del sistema, el automóvil puede autorizar el arranque.",
    note: "No todos los vehículos siguen el mismo procedimiento.",
    duration: 7.2,
    parts: ["START / STOP", "Inmovilizador", "ECU"],
  },
};

export function stageInfo(
  mode: Mode,
  action: ActionId,
  stage: number,
): StageInfo {
  const base = (mode === "remote" ? REMOTE_STAGES : SMART_STAGES)[
    Math.min(LAST_STAGE, Math.max(0, stage))
  ];
  const override =
    action === "remoteStart"
      ? REMOTE_START_OVERRIDES[stage]
      : action === "smartStart"
        ? SMART_START_OVERRIDES[stage]
        : undefined;
  return override ? { ...base, ...override } : base;
}

export const stagesFor = (mode: Mode, action: ActionId) =>
  Array.from({ length: STAGE_COUNT }, (_, i) => stageInfo(mode, action, i));

/** Pasos visibles de la etapa final cuando se presiona START / STOP. */
export const SMART_START_STEPS = [
  "Se ilumina el botón START / STOP",
  "El sistema verifica la autorización",
  "Interviene el inmovilizador o sistema equivalente",
  "La ECU recibe la autorización de arranque",
  "Se enciende el tablero",
  "El motor arranca",
];

export type Outcome = { state: string; detail: string };

/** Resultado que se muestra al terminar la acción (texto público). */
export function outcomeFor(action: ActionId, vehicle: VehicleState): Outcome {
  switch (action) {
    case "unlock":
      return {
        state: "Vehículo abierto",
        detail:
          "Las luces parpadean y los actuadores liberan los seguros. Desbloquear no abre físicamente la puerta: sólo permite abrirla desde la manija.",
      };
    case "lock":
      return {
        state: "Vehículo cerrado",
        detail:
          "Los actuadores bloquean las puertas y las luces lo confirman con un destello.",
      };
    case "trunk":
      return vehicle.trunkOpen
        ? {
            state: "Cajuela abierta",
            detail:
              "El módulo libera el pestillo. Este vehículo ilustrativo tiene apertura motorizada, por eso la tapa también se levanta; en muchos autos sólo se libera el seguro.",
          }
        : {
            state: "Cajuela cerrada",
            detail:
              "En este vehículo ilustrativo con cajuela motorizada, la tapa baja y el pestillo vuelve a asegurar.",
          };
    case "panic":
      return vehicle.panic
        ? {
            state: "Alarma activada",
            detail:
              "Las luces parpadean de forma intermitente. En un vehículo real también suena el claxon; esta demostración es silenciosa.",
          }
        : {
            state: "Alarma desactivada",
            detail: "El vehículo detiene las luces intermitentes.",
          };
    case "remoteStart":
      return {
        state: "Motor encendido a distancia",
        detail:
          "Luces y tablero se encienden y el motor arranca con las puertas cerradas. Sólo ocurre en vehículos compatibles y equipados para ello.",
      };
    case "smartUnlock":
      return {
        state: "Vehículo abierto",
        detail:
          "Con la llave reconocida, tocar la manija libera los seguros. La llave puede seguir en tu bolsillo.",
      };
    case "smartEnter":
      return {
        state: "Acceso permitido",
        detail:
          "La puerta se abre desde la manija sin sacar la llave. El sistema sigue comprobando que la llave autorizada esté presente.",
      };
    case "smartStart":
      return {
        state: "Motor encendido",
        detail:
          "Con la llave dentro del vehículo y las condiciones de seguridad cumplidas, el sistema autoriza el arranque.",
      };
  }
}

/** Servicios reales del negocio relacionados con cada modalidad. */
export const RELATED_SERVICES: Record<
  Mode,
  { serviceId: string; label: string }[]
> = {
  remote: [
    { serviceId: "controles", label: "Programación de controles" },
    { serviceId: "reparacion", label: "Reparación de controles" },
  ],
  smart: [
    { serviceId: "inteligentes", label: "Llaves inteligentes y de presencia" },
    { serviceId: "chip", label: "Programación de llaves con chip" },
  ],
};

export function applyAction(
  vehicle: VehicleState,
  action: ActionId,
): VehicleState {
  switch (action) {
    case "unlock":
    case "smartUnlock":
      return { ...vehicle, locked: false, panic: false };
    case "lock":
      return {
        ...vehicle,
        locked: true,
        doorOpen: false,
        trunkOpen: false,
        panic: false,
      };
    case "trunk":
      return { ...vehicle, trunkOpen: !vehicle.trunkOpen };
    case "panic":
      return { ...vehicle, panic: !vehicle.panic };
    case "remoteStart":
      return { ...vehicle, locked: true, doorOpen: false, engineOn: true };
    case "smartEnter":
      return { ...vehicle, locked: false, doorOpen: true, panic: false };
    case "smartStart":
      return {
        ...vehicle,
        locked: false,
        doorOpen: false,
        engineOn: true,
        panic: false,
      };
  }
}

export function createInitialState(mode: Mode = "remote"): SimState {
  return {
    mode,
    action: defaultAction(mode),
    stage: 0,
    status: "idle",
    clock: "end",
    runId: 0,
    vehicle: INITIAL_VEHICLE,
    vehicleBefore: INITIAL_VEHICLE,
  };
}

/** Entra a una etapa manteniendo coherente el estado del vehículo. */
function enterStage(
  state: SimState,
  stage: number,
  patch: Partial<SimState>,
): SimState {
  const reachesAction = stage === LAST_STAGE && state.stage !== LAST_STAGE;
  const leavesAction = stage !== LAST_STAGE && state.stage === LAST_STAGE;
  return {
    ...state,
    ...patch,
    stage,
    vehicle: reachesAction
      ? applyAction(state.vehicleBefore, patch.action ?? state.action)
      : leavesAction
        ? state.vehicleBefore
        : state.vehicle,
  };
}

function startRun(state: SimState, action: ActionId): SimState {
  // Smart Key: una vez autenticada la llave, elegir otra función repite sólo
  // la etapa final (no hay que "acercarse" de nuevo).
  const replayFinal =
    state.mode === "smart" &&
    (state.status === "done" || state.stage === LAST_STAGE) &&
    state.status !== "idle";
  if (replayFinal) {
    return {
      ...state,
      action,
      stage: LAST_STAGE,
      status: "running",
      clock: "run",
      runId: state.runId + 1,
      vehicleBefore: state.vehicle,
      vehicle: applyAction(state.vehicle, action),
    };
  }
  // Cualquier otro caso reinicia la secuencia desde la primera etapa. Si se
  // interrumpe una acción a medias se parte del estado previo del vehículo.
  const base =
    state.status === "done" || state.status === "idle"
      ? state.vehicle
      : state.vehicleBefore;
  return {
    ...state,
    action,
    stage: 0,
    status: "running",
    clock: "run",
    runId: state.runId + 1,
    vehicle: base,
    vehicleBefore: base,
  };
}

export function reduce(state: SimState, event: SimEvent): SimState {
  switch (event.type) {
    case "SET_MODE": {
      if (event.mode === state.mode) return state;
      return { ...createInitialState(event.mode), runId: state.runId + 1 };
    }

    case "RESET":
      return { ...createInitialState(state.mode), runId: state.runId + 1 };

    case "PRESS": {
      if (actionInfo(event.action).mode !== state.mode) return state;
      return startRun(state, event.action);
    }

    case "START":
      return startRun(
        // "Iniciar" siempre recorre la secuencia completa.
        { ...state, status: state.status === "done" ? "idle" : state.status },
        state.action,
      );

    case "PAUSE":
      if (state.status !== "running") return state;
      return { ...state, status: "paused", clock: "freeze" };

    case "RESUME": {
      if (state.status !== "paused") return state;
      // Si la etapa ya se mostró completa, continuar pasa a la siguiente.
      if (state.clock === "end") {
        if (state.stage >= LAST_STAGE) return { ...state, status: "done" };
        return enterStage(state, state.stage + 1, {
          status: "running",
          clock: "run",
        });
      }
      return { ...state, status: "running", clock: "run" };
    }

    case "NEXT": {
      if (state.status === "idle") return startRun(state, state.action);
      if (state.status === "done") return state;
      if (state.stage >= LAST_STAGE) {
        return { ...state, status: "done", clock: "end" };
      }
      const stepping = state.status === "paused";
      return enterStage(state, state.stage + 1, {
        clock: stepping ? "end" : "run",
      });
    }

    case "PREV": {
      if (state.status === "idle") return state;
      if (state.stage === 0) {
        return state.status === "paused" ? { ...state, clock: "end" } : state;
      }
      // Retroceder siempre deja la demostración en pausa, por pasos.
      return enterStage(state, state.stage - 1, {
        status: "paused",
        clock: "end",
      });
    }

    case "STAGE_ELAPSED": {
      if (
        state.status !== "running" ||
        event.runId !== state.runId ||
        event.stage !== state.stage
      ) {
        return state;
      }
      if (state.stage >= LAST_STAGE) {
        return { ...state, status: "done", clock: "end" };
      }
      return enterStage(state, state.stage + 1, { clock: "run" });
    }
  }
}

/** Lecturas del estado del vehículo para el panel (texto público). */
export function vehicleReadout(vehicle: VehicleState) {
  return [
    {
      id: "locks",
      label: "Seguros",
      value: vehicle.locked ? "Cerrados" : "Abiertos",
      on: !vehicle.locked,
    },
    {
      id: "door",
      label: "Puerta",
      value: vehicle.doorOpen ? "Abierta" : "Cerrada",
      on: vehicle.doorOpen,
    },
    {
      id: "trunk",
      label: "Cajuela",
      value: vehicle.trunkOpen ? "Abierta" : "Cerrada",
      on: vehicle.trunkOpen,
    },
    {
      id: "engine",
      label: "Motor",
      value: vehicle.engineOn ? "Encendido" : "Apagado",
      on: vehicle.engineOn,
    },
    {
      id: "alarm",
      label: "Alarma",
      value: vehicle.panic ? "Activada" : "En reposo",
      on: vehicle.panic,
    },
  ];
}
