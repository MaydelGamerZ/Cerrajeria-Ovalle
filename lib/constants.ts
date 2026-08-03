export const siteName = "Cerrajería Ovalle";
export const siteDescription =
  "Cerrajería tradicional y automotriz en Mazatlán: llaves, cerraduras, aperturas y servicios para vehículos. Confirma disponibilidad por teléfono.";
const normalizeSiteUrl = (value: string) => {
  const trimmedValue = value.trim();

  if (!trimmedValue) {
    return undefined;
  }

  const urlWithProtocol = /^https?:\/\//i.test(trimmedValue)
    ? trimmedValue
    : `https://${trimmedValue}`;

  return urlWithProtocol.replace(/\/+$/, "");
};
const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL
  ? normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL)
  : undefined;
const vercelSiteUrl = process.env.VERCEL_URL
  ? normalizeSiteUrl(process.env.VERCEL_URL)
  : undefined;

export const siteUrl =
  configuredSiteUrl || vercelSiteUrl || "http://localhost:3000";
