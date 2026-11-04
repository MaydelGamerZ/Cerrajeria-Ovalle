/**
 * Registry of 3D models shown on the site.
 *
 * - "procedural" models are built in code (see proceduralKey.ts); they are
 *   generic illustrations, not photographs of a specific product.
 * - To add a model of your own, export it as .glb (Draco or Meshopt
 *   compressed, textures ≤ 2048 px), place it in /public/models/ and add an
 *   entry with kind "gltf". KeyViewer loads it with GLTFLoader and centers
 *   and scales it automatically. See docs/ANIMATIONS.md › "Modelos 3D".
 */
export type ModelEntry =
  | { id: string; label: string; kind: "procedural" }
  | {
      id: string;
      label: string;
      kind: "gltf";
      url: string;
      /** Optional uniform scale applied after auto-fit. */
      scale?: number;
    };

export const MODELS: Record<string, ModelEntry> = {
  smartKey: {
    id: "smartKey",
    label: "Llave tipo navaja (representación 3D)",
    kind: "procedural",
  },
  // Example of a future uploaded model:
  // flipKey: { id: "flipKey", label: "Llave navaja", kind: "gltf", url: "/models/flip-key.glb" },
};

export type HotspotId = "lock" | "trunk" | "unlock" | "panic" | "blade";

export const HOTSPOTS: {
  id: HotspotId;
  label: string;
  short: string;
  serviceId: string;
  title: string;
  text: string;
}[] = [
  {
    id: "lock",
    label: "Botón cerrar",
    short: "Cerrar",
    serviceId: "chip",
    title: "Programación de llaves con chip",
    text: "Registramos y sincronizamos llaves con transponder para que tu vehículo las reconozca, según su sistema.",
  },
  {
    id: "trunk",
    label: "Botón cajuela",
    short: "Cajuela",
    serviceId: "reparacion",
    title: "Reparación de llaves y controles",
    text: "Revisamos botones, carcasas y componentes antes de pensar en reemplazar tu llave completa.",
  },
  {
    id: "unlock",
    label: "Botón abrir",
    short: "Abrir",
    serviceId: "controles",
    title: "Programación de controles automotrices",
    text: "Programamos y sincronizamos controles compatibles para que vuelvas a abrir y cerrar tu auto a distancia.",
  },
  {
    id: "panic",
    label: "Botón rojo de alarma",
    short: "Alarma",
    serviceId: "apertura",
    title: "Apertura de vehículos",
    text: "¿Las llaves se quedaron dentro? Te ayudamos a recuperar el acceso con procedimientos adecuados para tu vehículo.",
  },
  {
    id: "blade",
    label: "Botón cromado de la navaja",
    short: "Navaja",
    serviceId: "duplicado",
    title: "Duplicado y fabricación de llaves",
    text: "Cortamos y duplicamos llaves, incluidas las tipo navaja, y fabricamos llaves nuevas aunque ya no tengas copia.",
  },
];
