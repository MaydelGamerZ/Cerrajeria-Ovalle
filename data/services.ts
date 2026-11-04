export type Service = {
  id: string;
  short: string;
  title: string;
  tagline: string;
  body: string[];
  listTitle?: string;
  items?: string[];
  note?: string;
};

export const heroServices = [
  "Fabricación y duplicado de llaves automotrices",
  "Programación de llaves con chip",
  "Programación de controles automotrices",
  "Llaves inteligentes y de presencia",
  "Apertura de vehículos",
  "Recuperación de llaves extraviadas",
  "Reparación de llaves y controles",
];

export const services: Service[] = [
  {
    id: "duplicado",
    short: "Duplicado de llaves",
    title: "Duplicado de llaves automotrices",
    tagline: "Ten una llave de respaldo antes de necesitarla.",
    body: [
      "Realizamos duplicados de llaves automotrices, desde llaves convencionales hasta modelos que incorporan chip electrónico.",
      "Una llave adicional puede ayudarte a evitar complicaciones y gastos mayores en caso de pérdida o daño de tu llave principal.",
    ],
    listTitle: "Servicios disponibles",
    items: [
      "Copias de llaves convencionales",
      "Duplicado de llaves con chip",
      "Duplicado de llaves con control integrado",
      "Revisión de compatibilidad según el vehículo",
    ],
    note: "La disponibilidad depende de la marca, modelo y año.",
  },
  {
    id: "chip",
    short: "Llaves con chip",
    title: "Programación de llaves con chip",
    tagline:
      "Una llave que funciona correctamente debe ser reconocida por tu vehículo.",
    body: [
      "Muchos automóviles modernos incorporan chips electrónicos o transponders que se comunican con el sistema de seguridad del vehículo para autorizar el encendido.",
      "Realizamos trabajos de programación y sincronización de llaves compatibles con estos sistemas.",
    ],
    listTitle: "Podemos ayudarte con",
    items: [
      "Programación de llaves con chip",
      "Registro de nuevas llaves compatibles",
      "Sincronización de transponders",
      "Revisión de opciones cuando el vehículo no reconoce la llave",
    ],
  },
  {
    id: "controles",
    short: "Controles",
    title: "Programación de controles automotrices",
    tagline:
      "Recupera la comodidad de abrir y cerrar tu automóvil con su control.",
    body: [
      "Atendemos servicios de programación y sincronización de controles automotrices, dependiendo de las características del sistema de acceso de cada vehículo.",
    ],
    listTitle: "Servicios relacionados",
    items: [
      "Programación de controles",
      "Sincronización de controles compatibles",
      "Configuración de controles de reemplazo",
      "Revisión de controles que presentan fallas",
    ],
  },
  {
    id: "inteligentes",
    short: "Llaves inteligentes",
    title: "Llaves inteligentes y de presencia",
    tagline: "Soluciones para vehículos con sistemas modernos de acceso.",
    body: [
      "Las llaves inteligentes o de proximidad permiten utilizar determinadas funciones del automóvil sin introducir físicamente una llave convencional.",
      "Contamos con servicios relacionados con la programación y configuración de llaves de presencia compatibles.",
    ],
    listTitle: "Atendemos",
    items: [
      "Llaves de proximidad",
      "Llaves inteligentes",
      "Programación de llaves de presencia",
      "Sincronización con sistemas de acceso compatibles",
    ],
    note: "Es necesario confirmar previamente la compatibilidad del vehículo.",
  },
  {
    id: "desde-cero",
    short: "Llaves desde cero",
    title: "Fabricación de llaves desde cero",
    tagline: "¿Perdiste todas las llaves de tu automóvil?",
    body: [
      "Perder la única llave de un vehículo puede convertirse en un problema importante. Ofrecemos alternativas para fabricar una nueva llave incluso cuando ya no cuentas con una copia.",
      "Según el sistema de tu automóvil, podemos evaluar opciones de fabricación, programación y recuperación de acceso.",
    ],
    listTitle: "Casos que atendemos",
    items: [
      "Pérdida total de llaves",
      "Automóviles sin llave de repuesto",
      "Necesidad de fabricar una llave nueva",
      "Programación de la nueva llave cuando el vehículo lo requiera",
    ],
    note: "La viabilidad depende de la marca, modelo, año y sistema de seguridad del vehículo. Se podrá solicitar documentación que acredite la propiedad o autorización.",
  },
  {
    id: "apertura",
    short: "Apertura de vehículos",
    title: "Apertura de vehículos",
    tagline: "¿Dejaste las llaves dentro de tu automóvil?",
    body: [
      "Ofrecemos servicios de apertura de vehículos para situaciones en las que las llaves quedaron encerradas o no es posible acceder mediante los medios habituales.",
      "Nuestro objetivo es ayudarte a recuperar el acceso mediante procedimientos adecuados para el tipo de vehículo.",
    ],
    note: "Consulta la disponibilidad del servicio, la ubicación de atención y los requisitos de autorización.",
  },
  {
    id: "reparacion",
    short: "Reparación",
    title: "Reparación de llaves y controles",
    tagline: "No siempre es necesario reemplazar completamente tu llave.",
    body: [
      "Cuando una llave o control presenta daños físicos, botones deteriorados o problemas en alguno de sus componentes, podemos revisar las opciones de reparación disponibles.",
    ],
    listTitle: "Servicios relacionados",
    items: [
      "Reparación de controles automotrices",
      "Sustitución de carcasas dañadas",
      "Cambio de botones",
      "Revisión de componentes",
      "Reparación de llaves automotrices compatibles",
    ],
    note: "La posibilidad de reparación depende del estado de la llave o control.",
  },
  {
    id: "carcasas",
    short: "Carcasas",
    title: "Cambio de carcasas de llaves automotrices",
    tagline: "Renueva el exterior de tu llave.",
    body: [
      "Con el uso diario, las carcasas pueden desgastarse, romperse o presentar daños que dificultan su funcionamiento.",
      "Ofrecemos reemplazo de carcasas compatibles para recuperar una mejor presentación y funcionalidad física de tu llave.",
    ],
  },
  {
    id: "sincronizacion",
    short: "Sincronización",
    title: "Sincronización de llaves y controles",
    tagline: "Soluciones para sistemas de acceso electrónico.",
    body: [
      "Cuando se requiere registrar o sincronizar una llave o control con el vehículo, es importante utilizar procedimientos compatibles con sus sistemas electrónicos.",
      "Realizamos trabajos de sincronización de llaves y controles según las características técnicas de cada automóvil.",
    ],
  },
];
