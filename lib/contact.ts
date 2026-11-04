import { businesses } from "@/data/businesses";

const business = businesses[0];

/** WhatsApp line verified on the official Facebook page button. */
export const WHATSAPP_NUMBER = "526691211298";

export const phoneHref = (phone: string) =>
  `tel:+52${phone.replaceAll(" ", "")}`;

export function whatsappHref(message?: string) {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export const DEFAULT_WA_MESSAGE =
  "Hola, buen día. Quisiera información sobre un servicio de cerrajería automotriz.";

export function serviceMessage(
  service: string,
  vehicle?: { brand?: string; model?: string; year?: string },
) {
  const parts = [
    `Hola, buen día. Quisiera información sobre ${service.toLowerCase()}.`,
  ];
  const brand = vehicle?.brand?.trim();
  const model = vehicle?.model?.trim();
  const year = vehicle?.year?.trim();
  if (brand || model || year) {
    const car = [
      brand && `marca ${brand}`,
      model && `modelo ${model}`,
      year && `año ${year}`,
    ]
      .filter(Boolean)
      .join(", ");
    parts.push(`Mi automóvil es ${car}.`);
  }
  return parts.join(" ");
}

export function googleDirectionsUrl(origin?: { lat: number; lng: number }) {
  const { coordinates } = business;
  const params = new URLSearchParams({
    api: "1",
    destination: `${coordinates.lat},${coordinates.lng}`,
    travelmode: "driving",
  });
  if (origin) params.set("origin", `${origin.lat},${origin.lng}`);
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

export const SOCIAL = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/profile.php?id=100057527346774",
  },
  {
    label: "TikTok",
    href: "https://www.tiktok.com/@cerrajeriaovalle",
  },
];

export const DIRECTIONS_EVENT = "ovalle:directions";
