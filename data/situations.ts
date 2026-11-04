export type Situation = {
  id: string;
  label: string;
  title: string;
  advice: string;
  services: string[];
  bring: string[];
};

export const situations: Situation[] = [
  {
    id: "afuera",
    label: "Me quedé afuera",
    title: "Las llaves se quedaron dentro del carro.",
    advice:
      "Llámanos y dinos dónde está el vehículo, la marca y el modelo. Te confirmamos si podemos abrirlo y cómo te atendemos.",
    services: [
      "Apertura de vehículos",
      "Recuperación de llaves dentro del vehículo",
    ],
    bring: ["Marca, modelo y año", "Dónde está el vehículo"],
  },
  {
    id: "perdida",
    label: "Perdí la llave",
    title: "No tienes ninguna llave del carro.",
    advice:
      "Podemos fabricar una llave nueva desde cero según la marca, el modelo y el año. Confírmalo por teléfono antes de venir.",
    services: [
      "Fabricación de llaves desde cero",
      "Soluciones por pérdida total de llaves",
      "Programación de chips y transponders",
    ],
    bring: ["Marca, modelo y año", "Tarjeta de circulación o factura"],
  },
  {
    id: "duplicado",
    label: "Quiero un duplicado",
    title: "Tienes una llave y quieres otra de repuesto.",
    advice:
      "Trae la llave que funciona. Si tiene chip o control, la copiamos y programamos para que arranque igual que la original.",
    services: [
      "Duplicado de llaves automotrices",
      "Programación de chips y transponders",
      "Sincronización de llaves y controles",
    ],
    bring: ["La llave original", "El vehículo, si tiene chip"],
  },
  {
    id: "control",
    label: "El control no funciona",
    title: "El control no abre o los botones fallan.",
    advice:
      "Revisamos si es la pila, los botones, la carcasa o la programación, y te decimos qué conviene: reparar o reemplazar.",
    services: [
      "Programación y reparación de controles",
      "Cambio de carcasas, botones y componentes",
      "Reparación de llaves automotrices",
    ],
    bring: ["El control o la llave", "Marca, modelo y año"],
  },
  {
    id: "presencia",
    label: "Llave de presencia",
    title: "Tu carro arranca con botón y llave de proximidad.",
    advice:
      "Atendemos llaves de presencia o proximidad según compatibilidad. Llámanos con los datos del vehículo para confirmar.",
    services: [
      "Llaves de presencia o proximidad",
      "Sincronización de llaves y controles",
    ],
    bring: ["Marca, modelo y año", "La llave actual, si la tienes"],
  },
];

/** Opening hours by JS weekday (0 = domingo). Times in minutes after midnight. */
export const weeklyHours: Record<
  number,
  { open: number; close: number } | null
> = {
  0: null,
  1: { open: 9 * 60, close: 19 * 60 },
  2: { open: 9 * 60, close: 19 * 60 },
  3: { open: 9 * 60, close: 19 * 60 },
  4: { open: 9 * 60, close: 19 * 60 },
  5: { open: 9 * 60, close: 19 * 60 },
  6: { open: 9 * 60, close: 17 * 60 },
};

export const dayNames = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];
