"use client";

import type { FobButtonId } from "@/components/three/RemoteControllerModel";
import Schematic from "@/components/three/Schematic";
import {
  type ActionId,
  LAST_STAGE,
  MODES,
  type Mode,
  RELATED_SERVICES,
  SMART_START_STEPS,
  actionsFor,
  createInitialState,
  outcomeFor,
  reduce,
  stageInfo,
  stagesFor,
  vehicleReadout,
} from "@/components/three/simulationStates";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  LockKeyhole,
  LockKeyholeOpen,
  Pause,
  Play,
  Power,
  RotateCcw,
  ShieldCheck,
  Siren,
  Zap,
} from "lucide-react";
import { useReducedMotion } from "motion/react";
import dynamic from "next/dynamic";
import {
  type CSSProperties,
  type ComponentType,
  useCallback,
  useEffect,
  useReducer,
  useRef,
  useState,
} from "react";

const RemoteExperience = dynamic(
  () => import("@/components/three/RemoteExperience"),
  { ssr: false },
);

const ACTION_ICONS: Record<
  ActionId,
  ComponentType<{ size?: number | string }>
> = {
  unlock: LockKeyholeOpen,
  lock: LockKeyhole,
  trunk: CarTrunk,
  panic: Siren,
  remoteStart: Zap,
  smartUnlock: LockKeyholeOpen,
  smartEnter: CarDoor,
  smartStart: Power,
};

function CarTrunk({ size = 18 }: { size?: number | string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 17v-3l3.5-1L8 9.5h6l2.5 3.5 4.5 1v3z" />
      <path d="M16.5 12.5 21 7.5" />
      <circle cx="7" cy="17.5" r="1.7" />
      <circle cx="17" cy="17.5" r="1.7" />
    </svg>
  );
}

function CarDoor({ size = 18 }: { size?: number | string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 20V11l5-7h7v16z" />
      <path d="M6 11h12M14 14.5h1.5" />
    </svg>
  );
}

function canUseWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGL2RenderingContext && canvas.getContext("webgl2"),
    );
  } catch {
    return false;
  }
}

type View = "pending" | "loading" | "ready" | "fallback";

export default function TechnologyExperience({
  onOpenService,
}: {
  onOpenService: (serviceId: string) => void;
}) {
  const [sim, dispatch] = useReducer(reduce, undefined, () =>
    createInitialState("remote"),
  );
  const reduceMotion = useReducedMotion() ?? false;
  const stageRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>("pending");

  // El módulo 3D sólo se descarga al acercarse a la pantalla.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    if (!canUseWebGL()) {
      setView("fallback");
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        setView((current) => (current === "pending" ? "loading" : current));
      },
      { rootMargin: "500px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const info = stageInfo(sim.mode, sim.action, sim.stage);
  const stages = stagesFor(sim.mode, sim.action);
  const outcome = outcomeFor(sim.action, sim.vehicle);
  const actions = actionsFor(sim.mode);

  // Avance automático de etapas (con tiempo restante al pausar).
  const remaining = useRef(0);
  const timerKey = useRef("");
  useEffect(() => {
    if (sim.status !== "running") return;
    if (reduceMotion) {
      // Sin movimiento: se avanza por pasos, nunca solo.
      dispatch({ type: "PAUSE" });
      return;
    }
    const key = `${sim.runId}:${sim.stage}`;
    if (timerKey.current !== key) {
      timerKey.current = key;
      remaining.current = info.duration * 1000;
    }
    const started = performance.now();
    const { runId, stage } = sim;
    const id = window.setTimeout(
      () => dispatch({ type: "STAGE_ELAPSED", runId, stage }),
      Math.max(0, remaining.current),
    );
    return () => {
      window.clearTimeout(id);
      remaining.current -= performance.now() - started;
    };
  }, [sim, info.duration, reduceMotion]);

  const press = useCallback(
    (action: ActionId) => dispatch({ type: "PRESS", action }),
    [],
  );

  const onFobPress = useCallback(
    (button: FobButtonId) => {
      if (sim.mode === "remote") {
        press(button);
      } else if (sim.status === "idle" || sim.status === "done") {
        dispatch({ type: "START" });
      }
    },
    [sim.mode, sim.status, press],
  );

  const idle = sim.status === "idle";
  const done = sim.status === "done";
  const atFinal = sim.stage === LAST_STAGE && !idle;
  const stepMode = reduceMotion || sim.status === "paused";
  const related = RELATED_SERVICES[sim.mode];
  const progressStyle = {
    "--tx-duration": `${info.duration}s`,
  } as CSSProperties;

  const announce = idle
    ? ""
    : done
      ? `Demostración terminada: ${outcome.state}.`
      : `Etapa ${sim.stage + 1} de 4: ${info.title}.`;

  return (
    <section id="tecnologia" className="tech" aria-labelledby="tech-title">
      <div className="wrap">
        <div className="tx" data-mode={sim.mode} data-status={sim.status}>
          <header className="tx-head">
            <h2 id="tech-title" className="h2">
              Así se comunica tu control con el automóvil
            </h2>
            <p className="tx-lead">
              Presiona un botón del control y sigue la señal hasta que el
              vehículo responde.
            </p>
          </header>

          <div className="tx-modes" role="radiogroup" aria-label="Tipo de llave">
            {MODES.map((mode) => (
              <button
                key={mode.id}
                type="button"
                // biome-ignore lint/a11y/useSemanticElements: segmented control styled as buttons; radio semantics are announced via role.
                role="radio"
                aria-checked={sim.mode === mode.id}
                className={sim.mode === mode.id ? "is-on" : undefined}
                onClick={() =>
                  dispatch({ type: "SET_MODE", mode: mode.id as Mode })
                }
              >
                {mode.label}
              </button>
            ))}
          </div>

          <div
            ref={stageRef}
            className="tx-stage"
            data-view={view}
            data-stage={idle ? "idle" : sim.stage}
          >
            {(view === "loading" || view === "ready") && (
              <RemoteExperience
                sim={sim}
                reducedMotion={reduceMotion}
                onPress={onFobPress}
                onReady={() => setView("ready")}
                onFail={() => setView("fallback")}
              />
            )}
            {view !== "ready" && (
              <div className="tx-poster">
                <Schematic sim={sim} />
                {view === "loading" && (
                  <span className="tx-loading">Cargando modelo 3D…</span>
                )}
              </div>
            )}
            {view === "ready" && idle && (
              <p className="tx-hint">
                {sim.mode === "remote"
                  ? "Toca un botón del control · arrastra para girarlo"
                  : "Toca la llave para acercarla al vehículo"}
              </p>
            )}
            {view === "fallback" && (
              <p className="tx-hint">
                Vista simplificada: tu navegador no admite gráficos 3D.
              </p>
            )}
          </div>

          <div className="tx-actions">
            <p className="tx-k">
              {sim.mode === "remote"
                ? "Botones del control"
                : "Funciones con la llave reconocida"}
            </p>
            <div className="tx-buttons">
              {actions.map((action) => {
                const Icon = ACTION_ICONS[action.id];
                const active = sim.action === action.id && !idle;
                return (
                  <button
                    key={action.id}
                    type="button"
                    className={`tx-act ${active ? "is-on" : ""}`}
                    aria-pressed={active}
                    onClick={() => press(action.id)}
                  >
                    <Icon size={18} aria-hidden="true" />
                    <span>
                      {action.label}
                      {action.requires && <small>{action.requires}</small>}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="tx-hintline">
              {MODES.find((m) => m.id === sim.mode)?.hint}
            </p>
          </div>

          <div className="tx-transport">
            {idle || done ? (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => dispatch({ type: "START" })}
              >
                <Play size={16} aria-hidden="true" />
                {done ? "Repetir demostración" : "Iniciar demostración"}
              </button>
            ) : reduceMotion ? null : sim.status === "running" ? (
              <button
                type="button"
                className="btn btn-glass btn-sm"
                onClick={() => dispatch({ type: "PAUSE" })}
              >
                <Pause size={16} aria-hidden="true" />
                Pausar
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => dispatch({ type: "RESUME" })}
              >
                <Play size={16} aria-hidden="true" />
                Continuar
              </button>
            )}
            <div className="tx-steps">
              <button
                type="button"
                className="tx-ic"
                onClick={() => dispatch({ type: "PREV" })}
                disabled={idle || sim.stage === 0}
                aria-label="Etapa anterior"
                title="Etapa anterior"
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="tx-ic"
                onClick={() => dispatch({ type: "NEXT" })}
                disabled={done}
                aria-label="Siguiente etapa"
                title="Siguiente etapa"
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="tx-ic"
                onClick={() => dispatch({ type: "RESET" })}
                disabled={idle && sim.vehicle.locked && !sim.vehicle.engineOn}
                aria-label="Reiniciar demostración"
                title="Reiniciar"
              >
                <RotateCcw size={16} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="tx-info">
            <ol className="tx-progress" aria-label="Etapas del proceso">
              {stages.map((stage, index) => {
                const state = idle
                  ? "todo"
                  : index < sim.stage || done
                    ? "done"
                    : index === sim.stage
                      ? "now"
                      : "todo";
                return (
                  <li
                    key={stage.code}
                    className={`is-${state}`}
                    aria-current={state === "now" ? "step" : undefined}
                  >
                    <span className="tx-step-n">{stage.code}</span>
                    <span className="tx-step-t">{stage.title}</span>
                    <span className="tx-bar" aria-hidden="true">
                      {state === "now" && (
                        <i
                          key={`${sim.runId}:${sim.stage}:${sim.clock === "end"}`}
                          className={
                            sim.clock === "end" || stepMode ? "is-full" : ""
                          }
                          style={{
                            ...progressStyle,
                            animationPlayState:
                              sim.status === "running" ? "running" : "paused",
                          }}
                        />
                      )}
                    </span>
                  </li>
                );
              })}
            </ol>

            <div className="tx-card" key={idle ? "idle" : sim.stage}>
              {idle ? (
                <>
                  <p className="tx-code">Demostración interactiva</p>
                  <p className="tx-text">
                    {sim.mode === "remote"
                      ? "Elige una función. Verás cómo el control prepara la señal, cómo viaja por radio, cómo el vehículo la verifica y qué sistema ejecuta la acción."
                      : "Una llave inteligente no espera a que presiones un botón: el vehículo la busca cuando está cerca. Inicia la demostración para ver el intercambio."}
                  </p>
                </>
              ) : (
                <>
                  <p className="tx-code">
                    {info.code} / {info.title}
                  </p>
                  <p className="tx-text">{info.text}</p>
                  {info.note && <p className="tx-note">{info.note}</p>}
                  {atFinal && sim.action === "smartStart" && (
                    <ol
                      className={`tx-sequence ${
                        sim.clock === "end" || done ? "is-full" : ""
                      } ${sim.status === "paused" ? "is-paused" : ""}`}
                      key={sim.runId}
                    >
                      {SMART_START_STEPS.map((step, index) => (
                        <li
                          key={step}
                          style={
                            {
                              "--tx-delay": `${[0.3, 0.8, 1.6, 3.6, 4.2, 5.4][index]}s`,
                            } as CSSProperties
                          }
                        >
                          {step}
                        </li>
                      ))}
                    </ol>
                  )}
                  {atFinal && (done || sim.clock === "end") && (
                    <p className="tx-outcome">
                      <ShieldCheck size={18} aria-hidden="true" />
                      <span>
                        <strong>{outcome.state}</strong>
                        {outcome.detail}
                      </span>
                    </p>
                  )}
                </>
              )}
            </div>

            <dl className="tx-readout" aria-label="Estado actual del vehículo">
              {vehicleReadout(sim.vehicle).map((item) => (
                <div key={item.id} className={item.on ? "is-on" : undefined}>
                  <dt>{item.label}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>

            <p className="tx-related">
              <span>¿Necesitas programar o reparar tu control?</span>
              {related.map((service) => (
                <button
                  key={service.serviceId}
                  type="button"
                  onClick={() => onOpenService(service.serviceId)}
                >
                  {service.label}
                  <ArrowUpRight size={14} aria-hidden="true" />
                </button>
              ))}
            </p>
          </div>

          <p className="sr-only" aria-live="polite">
            {announce}
          </p>
        </div>
        <p className="tx-legal">
          Simulación educativa con modelos genéricos; no controla ningún
          vehículo. El funcionamiento real varía según fabricante, modelo y año.
        </p>
      </div>
    </section>
  );
}
