import type { SimState } from "./simulationStates";

/**
 * Esquema 2D original de la simulación. Se muestra mientras carga el modelo
 * 3D y lo sustituye por completo cuando WebGL no está disponible. No depende
 * de Three.js y reacciona al mismo estado que la escena.
 */
export default function Schematic({ sim }: { sim: SimState }) {
  const stage = sim.status === "idle" ? "idle" : String(sim.stage);
  return (
    <svg
      className="sch"
      viewBox="0 0 720 400"
      data-stage={stage}
      data-mode={sim.mode}
      data-done={sim.status === "done"}
      data-unlocked={!sim.vehicle.locked}
      data-engine={sim.vehicle.engineOn}
      role="img"
      aria-label={
        sim.mode === "remote"
          ? "Esquema: el control envía una señal de radio a la antena del automóvil; el módulo de recepción y el BCM la verifican y ordenan la acción a los actuadores."
          : "Esquema: el automóvil detecta la llave inteligente dentro de su zona, intercambian información, el sistema de seguridad la autentica y permite el acceso o el arranque."
      }
    >
      <ellipse className="sch-zone" cx="520" cy="236" rx="196" ry="128" />

      {/* Control */}
      <g className="sch-fob">
        <rect x="70" y="118" width="92" height="176" rx="30" />
        <rect className="sch-band" x="64" y="198" width="104" height="5" rx="2" />
        <circle className="sch-led" cx="116" cy="140" r="4.5" />
        <rect className="sch-btn" x="88" y="156" width="56" height="26" rx="8" />
        <rect className="sch-btn" x="88" y="212" width="56" height="26" rx="8" />
        <rect className="sch-btn" x="88" y="246" width="56" height="26" rx="8" />
      </g>

      {/* Señales */}
      <g className="sch-waves">
        <path d="M196 170 Q214 206 196 242" />
        <path d="M226 152 Q254 206 226 260" />
        <path d="M258 134 Q296 206 258 278" />
        <path d="M292 118 Q340 206 292 294" />
      </g>
      <g className="sch-back">
        <path d="M330 300 Q260 330 190 304" />
        <path d="M204 296 l-14 8 l14 8" />
      </g>

      {/* Automóvil */}
      <g className="sch-car">
        <path d="M352 284 V252 Q354 234 374 228 L432 216 Q472 172 522 168 H592 Q630 172 652 214 L678 224 Q692 230 692 252 V284 Z" />
        <path
          className="sch-glass"
          d="M446 216 Q478 184 522 182 H544 V216 Z M556 182 H590 Q616 186 634 216 H556 Z"
        />
        <circle className="sch-wheel" cx="418" cy="286" r="27" />
        <circle className="sch-wheel" cx="632" cy="286" r="27" />
        <rect className="sch-lamp" x="352" y="238" width="14" height="12" rx="3" />
        <rect className="sch-lamp" x="680" y="236" width="12" height="12" rx="3" />
      </g>

      {/* Capa técnica */}
      <g className="sch-wires">
        <path d="M566 168 V200 H600" />
        <path d="M600 208 V250 H470" />
        <path d="M470 250 H420 M470 250 V238 H540 V248" />
      </g>
      <g className="sch-node sch-antenna">
        <path d="M560 168 l6 -16 l6 16 z" />
        <text x="566" y="140">Antena</text>
      </g>
      <g className="sch-node sch-receiver">
        <rect x="596" y="192" width="34" height="18" rx="4" />
        <text x="613" y="186">Receptor</text>
      </g>
      <g className="sch-node sch-bcm">
        <rect x="446" y="238" width="48" height="24" rx="5" />
        <text x="470" y="255">BCM</text>
      </g>
      <g className="sch-node sch-act">
        <circle cx="540" cy="250" r="7" />
        <text x="540" y="278">Actuador</text>
      </g>
      <g className="sch-node sch-ecu">
        <rect x="392" y="236" width="30" height="20" rx="4" />
        <text x="407" y="230">ECU</text>
      </g>
    </svg>
  );
}
