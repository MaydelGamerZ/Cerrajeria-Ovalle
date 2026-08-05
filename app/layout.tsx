import type { Metadata } from "next";
import "./globals.css";
import { businesses } from "@/data/businesses";
import { SITE_URL, siteDescription, siteName } from "@/lib/constants";

const iconUrl = new URL("/icon.svg", SITE_URL).toString();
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
    images: [{ url: iconUrl, type: "image/svg+xml" }],
  },
  twitter: {
    card: "summary_large_image",
    images: [iconUrl],
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: "/icon.svg",
    apple: [{ url: "/icon.svg", type: "image/svg+xml" }],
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
  image: iconUrl,
  logo: iconUrl,
  address: {
    "@type": "PostalAddress",
    streetAddress: businesses[0].address,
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
      <head>
        <link rel="canonical" href={canonicalUrl} />
      </head>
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
