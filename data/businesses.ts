import type { Business } from "@/types/business";

export const businesses: Business[] = [
  {
    id: "automotive",
    name: "Cerrajería Ovalle Automotriz Mazatlán",
    shortName: "Automotriz",
    description:
      "Tradición, experiencia y tecnología al servicio de tu vehículo: llaves, chips, controles, llaves inteligentes y apertura de vehículos en Mazatlán, Sinaloa.",
    address:
      "Av. Francisco Solís 07, esq. División del Norte, Francisco Villa, 82127 Mazatlán, Sin., México",
    phone: "669 121 1298",
    alternatePhone: "669 431 0192",
    hours: [
      "Lunes a viernes · 9:00 a. m. a 7:00 p. m.",
      "Sábados · 9:00 a. m. a 5:00 p. m.",
      "Domingos · cerrado",
    ],
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Cerrajer%C3%ADa+Ovalle+Automotriz+Mazatl%C3%A1n&query_place_id=ChIJq6kfq5hTn4YR90B1Ogwpa1M",
    directionsUrl:
      "https://www.google.com/maps/dir/?api=1&destination=Cerrajer%C3%ADa+Ovalle+Automotriz+Mazatl%C3%A1n&destination_place_id=ChIJq6kfq5hTn4YR90B1Ogwpa1M",
    coordinates: { lat: 23.248333, lng: -106.430812 },
    accent: "blue",
    images: {
      storefront: "/images/business/fachada-principal.webp",
      storefrontAlt:
        "Fachada de Cerrajería Ovalle Automotriz en Av. Francisco Solís, Mazatlán, con su muro verde y letreros azules",
      service: "/images/business/smart-key.webp",
      serviceAlt:
        "Llave inteligente con botones de cerrar, abrir, cajuela y alarma",
    },
  },
];
