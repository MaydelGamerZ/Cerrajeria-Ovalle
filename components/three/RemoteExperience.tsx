"use client";

import { FlipHorizontal2, Minus, Plus, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { FobButtonId } from "./RemoteControllerModel";
import { type SceneApi, createRemoteScene } from "./RemoteScene";
import type { SimState } from "./simulationStates";

type Props = {
  sim: SimState;
  reducedMotion: boolean;
  onPress: (button: FobButtonId) => void;
  /** La escena ya dibujó su primer cuadro. */
  onReady: () => void;
  /** WebGL falló o se perdió el contexto: mostrar el esquema 2D. */
  onFail: () => void;
};

/**
 * Lienzo WebGL de la simulación. Este módulo (y Three.js) sólo se descarga
 * cuando la sección se acerca a la pantalla; ver TechnologyExperience.
 */
export default function RemoteExperience({
  sim,
  reducedMotion,
  onPress,
  onReady,
  onFail,
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<SceneApi | null>(null);
  const simRef = useRef(sim);
  simRef.current = sim;
  const handlers = useRef({ onPress, onReady, onFail });
  handlers.current = { onPress, onReady, onFail };
  const [back, setBack] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    const labels = labelRef.current;
    if (!host || !labels) return;
    let api: SceneApi | null = null;
    try {
      api = createRemoteScene(host, labels, {
        reducedMotion,
        onPress: (button) => handlers.current.onPress(button),
        onReady: () => handlers.current.onReady(),
        onLost: () => handlers.current.onFail(),
      });
      api.setSim(simRef.current);
      apiRef.current = api;
    } catch {
      handlers.current.onFail();
    }
    return () => {
      apiRef.current = null;
      api?.dispose();
    };
  }, [reducedMotion]);

  useEffect(() => {
    apiRef.current?.setSim(sim);
    if (sim.status === "idle") setBack(false);
  }, [sim]);

  return (
    <>
      <div ref={hostRef} className="tx-host" />
      <div ref={labelRef} className="tx-labels" aria-hidden="true" />
      <div className="tx-tools" aria-label="Vista del modelo 3D">
        <button
          type="button"
          onClick={() => apiRef.current?.zoom(1)}
          aria-label="Acercar"
          title="Acercar"
        >
          <Plus size={17} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => apiRef.current?.zoom(-1)}
          aria-label="Alejar"
          title="Alejar"
        >
          <Minus size={17} aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-pressed={back}
          onClick={() => {
            apiRef.current?.flip();
            setBack((v) => !v);
          }}
          aria-label={
            back ? "Ver el frente del control" : "Ver el reverso del control"
          }
          title={back ? "Vista frontal" : "Vista posterior"}
        >
          <FlipHorizontal2 size={17} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => {
            apiRef.current?.reset();
            setBack(false);
          }}
          aria-label="Restablecer la vista"
          title="Restablecer la vista"
        >
          <RotateCcw size={16} aria-hidden="true" />
        </button>
      </div>
    </>
  );
}
