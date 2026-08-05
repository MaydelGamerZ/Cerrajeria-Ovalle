import type { Business } from "@/types/business";

export const businesses: Business[] = [
  {
    id: "automotive",
    name: "Cerrajería Ovalle Automotriz Mazatlán",
    shortName: "Automotriz",
    description:
      "Cerrajería automotriz en Mazatlán. Llaves, chips, controles, aperturas y sistemas de acceso vehicular. Visítanos en Av. Francisco Solís 07.",
    address: "Av. Francisco Solís 07",
    phone: "669 121 1298",
    alternatePhone: "669 431 0192",
    hours: ["Lunes a sábado · 8:30–19:00", "Domingo · cerrado"],
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Av.+Francisco+Solis+07",
    accent: "blue",
    images: {
      storefront: "/images/business/automotive-storefront.avif",
      storefrontAlt: "Fachada de Cerrajería Ovalle Automotriz en Mazatlán",
      service: "/images/business/automotive-key.avif",
      serviceAlt: "Llave automotriz para servicios de vehículos",
    },
  },
];
