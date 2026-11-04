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
    label: "Llave inteligente (representación 3D)",
    kind: "procedural",
  },
  // Example of a future uploaded model:
  // flipKey: { id: "flipKey", label: "Llave navaja", kind: "gltf", url: "/models/flip-key.glb" },
};

export type HotspotId = "lock" | "unlock" | "trunk" | "panic";

export const HOTSPOTS: {
  id: HotspotId;
  label: string;
  serviceId: string;
  title: string;
  text: string;
}[] = [
  {
    id: "lock",
    label: "Botón cerrar",
    serviceId: "chip",
    title: "Programación de llaves con chip",
    text: "Registramos y sincronizamos llaves con transponder para que tu vehículo las reconozca, según su sistema.",
  },
  {
    id: "unlock",
    label: "Botón abrir",
    serviceId: "duplicado",
    title: "Duplicado de llaves",
    text: "Copias de llaves convencionales, con chip o con control integrado, para que tengas un respaldo.",
  },
  {
    id: "trunk",
    label: "Botón cajuela",
    serviceId: "reparacion",
    title: "Reparación de llaves y controles",
    text: "Revisamos botones, carcasas y componentes antes de pensar en reemplazar tu llave completa.",
  },
  {
    id: "panic",
    label: "Botón alarma",
    serviceId: "inteligentes",
    title: "Llaves inteligentes y de presencia",
    text: "Programación y configuración de llaves de proximidad compatibles con tu sistema de acceso.",
  },
];
