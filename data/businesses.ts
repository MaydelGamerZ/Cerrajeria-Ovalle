import type { Business } from "@/types/business";

export const businesses: Business[] = [
  {
    id: "traditional",
    name: "Cerrajería Ovalle",
    shortName: "Tradicional",
    description: "El oficio de llaves y cerraduras en el Centro de Mazatlán.",
    address:
      "Calle Genaro Estrada 701, esquina Benito Juárez, colonia Centro, C.P. 82000, Mazatlán, Sinaloa.",
    street: "Calle Genaro Estrada",
    streetNumber: "701",
    addressLocality: "Mazatlán",
    addressRegion: "Sinaloa",
    postalCode: "82000",
    phone: "669 150 7613",
    alternatePhone: "669 982 2219",
    hours: [
      "Lunes a viernes · 9:00–19:00",
      "Sábado · 9:00–18:00",
      "Domingo · cerrado",
    ],
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Calle+Genaro+Estrada+701+esquina+Benito+Juarez+Centro+Mazatlan+Sinaloa",
    accent: "brass",
    images: {
      storefront: "/images/business/traditional-storefront.avif",
      storefrontAlt: "Fachada tradicional de Cerrajería Ovalle en Mazatlán",
      service: "/images/business/traditional-key.avif",
      serviceAlt: "Llave tradicional para un servicio de cerrajería",
    },
  },
  {
    id: "automotive",
    name: "Cerrajería Ovalle Automotriz Mazatlán",
    shortName: "Automotriz",
    description:
      "Mayor enfoque en vehículos, con el mismo oficio de cerrajería.",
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
