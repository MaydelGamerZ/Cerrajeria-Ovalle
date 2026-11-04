/**
 * Fotografías auténticas del negocio. Origen: Facebook oficial
 * (https://www.facebook.com/profile.php?id=100057527346774&sk=photos)
 * y fotografía de fachada proporcionada por el propietario del sitio.
 * Ver docs/MEDIA_ASSETS.md para el inventario completo.
 */
export type GalleryCategory =
  | "instalaciones"
  | "llaves"
  | "controles"
  | "programacion";

export type GalleryItem = {
  id: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  category: GalleryCategory;
};

export const galleryCategories: { id: GalleryCategory; label: string }[] = [
  { id: "instalaciones", label: "Instalaciones" },
  { id: "llaves", label: "Llaves" },
  { id: "controles", label: "Controles" },
  { id: "programacion", label: "Programación y equipos" },
];

export const gallery: GalleryItem[] = [
  {
    id: "local-acceso",
    src: "/images/gallery/fb-local-acceso.webp",
    width: 1187,
    height: 890,
    alt: "Entrada de Cerrajería Ovalle Automotriz con un automóvil en atención y el exhibidor de llaves al fondo",
    caption: "Atención en el local de Av. Francisco Solís",
    category: "instalaciones",
  },
  {
    id: "llave-vw",
    src: "/images/gallery/fb-llave-vw-navaja.webp",
    width: 500,
    height: 890,
    alt: "Llave tipo navaja con control de tres botones junto a la cajuela de un automóvil",
    caption: "Llave tipo navaja con control",
    category: "llaves",
  },
  {
    id: "programacion-modulo",
    src: "/images/gallery/fb-programacion-modulo.webp",
    width: 791,
    height: 593,
    alt: "Módulo electrónico conectado a un equipo programador junto a una llave tipo navaja",
    caption: "Programación en banco de trabajo",
    category: "programacion",
  },
  {
    id: "llaves-honda",
    src: "/images/gallery/fb-llaves-honda.webp",
    width: 791,
    height: 593,
    alt: "Dos llaves inteligentes de presencia frente al tablero encendido de un automóvil",
    caption: "Llaves de presencia entregadas",
    category: "controles",
  },
  {
    id: "local-muro",
    src: "/images/gallery/fb-local-muro.webp",
    width: 668,
    height: 1186,
    alt: "Muro verde de Cerrajería Ovalle Automotriz con el nombre del negocio y sus teléfonos",
    caption: "Nuestro muro sobre la avenida",
    category: "instalaciones",
  },
  {
    id: "llave-mercedes",
    src: "/images/gallery/fb-llave-mercedes-c280.webp",
    width: 800,
    height: 880,
    alt: "Llave inteligente de presencia colocada sobre el emblema trasero de un automóvil",
    caption: "Llave inteligente",
    category: "llaves",
  },
  {
    id: "controles-ford",
    src: "/images/gallery/fb-controles-ford.webp",
    width: 791,
    height: 593,
    alt: "Dos llaves con control integrado frente al volante de una camioneta",
    caption: "Llaves con control integrado",
    category: "controles",
  },
  {
    id: "llave-dodge",
    src: "/images/gallery/fb-llave-dodge.webp",
    width: 800,
    height: 880,
    alt: "Llave con chip y control de cinco botones frente al tablero de un automóvil",
    caption: "Llave con chip y control",
    category: "llaves",
  },
  {
    id: "modulo-electronico",
    src: "/images/gallery/fb-modulo-electronico.webp",
    width: 668,
    height: 890,
    alt: "Tarjeta electrónica de un módulo automotriz abierta sobre la mesa de trabajo",
    caption: "Revisión de módulo electrónico",
    category: "programacion",
  },
  {
    id: "llave-renault",
    src: "/images/gallery/fb-llave-renault.webp",
    width: 791,
    height: 593,
    alt: "Llave convencional y llave tipo navaja frente al volante de un automóvil",
    caption: "Llave original y llave nueva",
    category: "llaves",
  },
  {
    id: "llaves-mercedes",
    src: "/images/gallery/fb-llaves-presencia-mercedes.webp",
    width: 673,
    height: 667,
    alt: "Par de llaves inteligentes de presencia colocadas lado a lado",
    caption: "Par de llaves de presencia",
    category: "controles",
  },
  {
    id: "llave-fiat",
    src: "/images/gallery/fb-llave-fiat.webp",
    width: 500,
    height: 890,
    alt: "Llave con chip sostenida frente al volante de un automóvil",
    caption: "Llave con chip",
    category: "llaves",
  },
];
