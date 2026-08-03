import type { Business } from "@/types/business";

export const businesses: Business[] = [
  {
    id: "automotive",
    name: "Cerrajería Ovalle Automotriz Mazatlán",
    shortName: "Automotriz",
    description:
      "Soluciones automotrices para llaves, controles y sistemas de acceso vehicular.",
    address:
      "Av. Francisco Solís número 07, colonia Francisco Villa, C.P. 82127, Mazatlán, Sinaloa.",
    street: "Av. Francisco Solís",
    streetNumber: "07",
    addressLocality: "Mazatlán",
    addressRegion: "Sinaloa",
    postalCode: "82127",
    phone: "669 121 1298",
    alternatePhone: "669 431 0192",
    hours: ["Lunes a sábado · 8:30–19:00", "Domingo · cerrado"],
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Av.+Francisco+Solis+07+Francisco+Villa+Mazatlan+Sinaloa",
    accent: "blue",
    images: {
      storefront: "/images/business/automotive-storefront.avif",
      storefrontAlt: "Fachada de Cerrajería Ovalle Automotriz en Mazatlán",
      service: "/images/business/automotive-key.avif",
      serviceAlt: "Llave automotriz para servicios de vehículos",
    },
  },
];
