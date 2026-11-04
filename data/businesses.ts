import type { Business } from "@/types/business";

export const businesses: Business[] = [
  {
    id: "automotive",
    name: "Cerrajería Ovalle Automotriz Mazatlán",
    shortName: "Automotriz",
    description:
      "Tradición, experiencia y tecnología al servicio de tu vehículo: llaves, chips, controles, llaves inteligentes y apertura de vehículos en Mazatlán, Sinaloa.",
    address:
      "Av. Francisco Solís número 07, colonia Francisco Villa, C.P. 82127, Mazatlán, Sinaloa, México",
    phone: "669 121 1298",
    alternatePhone: "669 431 0192",
    hours: [
      "Lunes a viernes · 9:00 a. m. a 7:00 p. m.",
      "Sábados · 9:00 a. m. a 5:00 p. m.",
      "Domingos · cerrado",
    ],
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Av.+Francisco+Solis+numero+07%2C+colonia+Francisco+Villa%2C+82127%2C+Mazatlan%2C+Sinaloa%2C+Mexico",
    directionsUrl:
      "https://www.google.com/maps/dir/?api=1&destination=Av.+Francisco+Solis+07%2C+Francisco+Villa%2C+82127+Mazatlan%2C+Sinaloa%2C+Mexico",
    coordinates: { lat: 23.25205, lng: -106.43478 },
    accent: "blue",
    images: {
      storefront: "/images/business/fachada.webp",
      storefrontAlt: "Fachada de Cerrajería Ovalle Automotriz en Mazatlán",
      service: "/images/business/smart-key.webp",
      serviceAlt:
        "Llave inteligente con botones de cerrar, abrir, cajuela y alarma",
    },
  },
];
