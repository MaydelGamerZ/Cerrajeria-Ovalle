import type { Metadata } from "next";
import "./globals.css";
import { businesses } from "@/data/businesses";
import { siteDescription, siteName, siteUrl } from "@/lib/constants";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteName} | Cerrajería en Mazatlán`,
    template: `%s | ${siteName}`,
  },
  description: siteDescription,
  alternates: { canonical: "/" },
  keywords: [
    "cerrajería Mazatlán",
    "duplicado de llaves",
    "cerrajería automotriz Mazatlán",
    "cerraduras",
    "apertura de vehículos",
  ],
  openGraph: {
    title: `${siteName} | Cerrajería en Mazatlán`,
    description: siteDescription,
    type: "website",
    locale: "es_MX",
    siteName,
    url: siteUrl,
  },
  icons: { icon: "/images/logo/LogoCJO.svg" },
};

const traditionalBusinessJsonLd = {
  "@context": "https://schema.org",
  "@type": ["LocalBusiness", "Locksmith"],
  name: businesses[0].name,
  url: siteUrl,
  description: businesses[0].description,
  address: {
    "@type": "PostalAddress",
    streetAddress: `${businesses[0].street} ${businesses[0].streetNumber}`,
    addressLocality: businesses[0].addressLocality,
    addressRegion: businesses[0].addressRegion,
    postalCode: businesses[0].postalCode,
    addressCountry: "MX",
  },
  telephone: [businesses[0].phone, businesses[0].alternatePhone].map(
    (phone) => `+52 ${phone}`,
  ),
};

const automotiveBusinessJsonLd = {
  "@context": "https://schema.org",
  "@type": ["LocalBusiness", "Locksmith"],
  name: businesses[1].name,
  url: siteUrl,
  description: businesses[1].description,
  address: {
    "@type": "PostalAddress",
    streetAddress: `${businesses[1].street} ${businesses[1].streetNumber}`,
    addressLocality: businesses[1].addressLocality,
    addressRegion: businesses[1].addressRegion,
    postalCode: businesses[1].postalCode,
    addressCountry: "MX",
  },
  telephone: [businesses[1].phone, businesses[1].alternatePhone].map(
    (phone) => `+52 ${phone}`,
  ),
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-MX">
      <body>
        {children}
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD is generated from static local business data.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(traditionalBusinessJsonLd),
          }}
        />
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD is generated from static local business data.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(automotiveBusinessJsonLd),
          }}
        />
      </body>
    </html>
  );
}
