export const siteName = "Cerrajería Ovalle Automotriz Mazatlán";
export const siteDescription =
  "Una historia de trabajo iniciada por José Ovalle Durán y una experiencia que hoy continúa en soluciones de cerrajería automotriz en Mazatlán.";
const DEFAULT_SITE_URL = "https://www.cerrajeria-ovalle.online";

export function getSiteUrl(configuredUrl = process.env.NEXT_PUBLIC_SITE_URL) {
  const normalizedConfiguredUrl = configuredUrl?.trim();
  if (!normalizedConfiguredUrl) return DEFAULT_SITE_URL;

  try {
    const url = new URL(normalizedConfiguredUrl);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return DEFAULT_SITE_URL;
    }
    url.protocol = "https:";
    if (url.hostname === "cerrajeria-ovalle.online") {
      url.hostname = "www.cerrajeria-ovalle.online";
    }
    if (url.hostname !== "www.cerrajeria-ovalle.online") {
      return DEFAULT_SITE_URL;
    }
    url.pathname = "";
    url.search = "";
    url.hash = "";
    return url.toString().replace(/\/$/, "");
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export const SITE_URL = getSiteUrl();
export const siteLogoUrl = `${SITE_URL}/images/logo/logo-cerrajeria-ovalle.png`;
export const businessAddress = {
  streetAddress: "Av. Francisco Solís número 07, colonia Francisco Villa",
  addressLocality: "Mazatlán",
  addressRegion: "Sinaloa",
  postalCode: "82127",
  addressCountry: "MX",
} as const;
