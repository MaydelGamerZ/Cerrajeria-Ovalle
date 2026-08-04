import type { Metadata } from "next";
import "./globals.css";
import { businesses } from "@/data/businesses";
import { SITE_URL, siteDescription, siteName } from "@/lib/constants";

const socialImageUrl = new URL(
  "/images/logo/LogoCJO-removebg-preview.png",
  SITE_URL,
).toString();

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#050608",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${siteName} | Cerrajería en Mazatlán`,
    template: `%s | ${siteName}`,
  },
  description: siteDescription,
  alternates: { canonical: `${SITE_URL}/` },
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
    url: `${SITE_URL}/`,
    images: [{ url: socialImageUrl }],
  },
  twitter: {
    card: "summary_large_image",
    images: [socialImageUrl],
  },
  icons: {
    icon: [
      { url: "/favicon-16x16.png", type: "image/png", sizes: "16x16" },
      { url: "/favicon-32x32.png", type: "image/png", sizes: "32x32" },
      { url: "/favicon-48x48.png", type: "image/png", sizes: "48x48" },
      { url: "/favicon.ico", type: "image/x-icon" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/site.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Cerrajería Ovalle Automotriz",
    statusBarStyle: "black-translucent",
  },
};

const automotiveBusinessJsonLd = {
  "@context": "https://schema.org",
  "@type": ["LocalBusiness", "Locksmith"],
  name: businesses[0].name,
  url: `${SITE_URL}/`,
  description: businesses[0].description,
  image: socialImageUrl,
  logo: socialImageUrl,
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
            __html: JSON.stringify(automotiveBusinessJsonLd),
          }}
        />
      </body>
    </html>
  );
}
