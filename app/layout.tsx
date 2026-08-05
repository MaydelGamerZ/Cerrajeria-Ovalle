import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { businesses } from "@/data/businesses";
import {
  businessAddress,
  SITE_URL,
  siteDescription,
  siteLogoUrl,
  siteName,
} from "@/lib/constants";

const canonicalUrl = `${SITE_URL}/`;

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#050608",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Cerrajería Ovalle | Cerrajería Automotriz en Mazatlán",
    template: `%s | ${siteName}`,
  },
  description: siteDescription,
  alternates: {
    canonical: canonicalUrl,
  },
  keywords: [
    "cerrajería Mazatlán",
    "duplicado de llaves",
    "cerrajería automotriz Mazatlán",
    "cerraduras",
    "apertura de vehículos",
  ],
  openGraph: {
    title: "Cerrajería Ovalle | Cerrajería Automotriz en Mazatlán",
    description: siteDescription,
    type: "website",
    locale: "es_MX",
    siteName,
    url: `${SITE_URL}/`,
    images: [{ url: siteLogoUrl, width: 445, height: 445, alt: siteName }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Cerrajería Ovalle | Cerrajería Automotriz en Mazatlán",
    description: siteDescription,
    images: [siteLogoUrl],
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-48x48.png", type: "image/png", sizes: "48x48" },
      { url: "/favicon-96x96.png", type: "image/png", sizes: "96x96" },
      { url: "/favicon-192x192.png", type: "image/png", sizes: "192x192" },
      { url: "/favicon-512x512.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-touch-icon.png", type: "image/png", sizes: "180x180" }],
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
  image: siteLogoUrl,
  logo: siteLogoUrl,
  address: {
    "@type": "PostalAddress",
    ...businessAddress,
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
        <Analytics />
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
