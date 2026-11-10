import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import Script from "next/script";
import "@fontsource-variable/manrope/index.css";
import "@fontsource-variable/archivo/wght.css";
import "@fontsource-variable/archivo/wdth.css";
import "./globals.css";
import "./map.css";
import { businesses } from "@/data/businesses";
import { faqs } from "@/data/faq";
import {
  SITE_URL,
  businessAddress,
  siteLogoUrl,
  siteName,
} from "@/lib/constants";
import { SOCIAL } from "@/lib/contact";

const canonicalUrl = `${SITE_URL}/`;
const business = businesses[0];
const seoTitle =
  "Cerrajería Automotriz en Mazatlán | Cerrajería Ovalle Automotriz";
const seoDescription = `Duplicado de llaves automotrices, programación de llaves con chip y controles, llaves inteligentes, apertura de vehículos y reparación de controles en Mazatlán, Sinaloa. Desde 1980 en Av. Francisco Solís. Tel. ${business.phone}.`;
const ogImage = `${SITE_URL}/images/business/fachada-principal-og.jpg`;

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#10315A",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: seoTitle,
    template: `%s | ${siteName}`,
  },
  description: seoDescription,
  alternates: {
    canonical: canonicalUrl,
  },
  keywords: [
    "cerrajería automotriz Mazatlán",
    "duplicado de llaves automotrices Mazatlán",
    "programación de llaves con chip Mazatlán",
    "llaves inteligentes Mazatlán",
    "apertura de vehículos Mazatlán",
    "reparación de controles automotrices Mazatlán",
  ],
  openGraph: {
    title: seoTitle,
    description: seoDescription,
    type: "website",
    locale: "es_MX",
    siteName,
    url: canonicalUrl,
    images: [
      {
        url: ogImage,
        width: 1200,
        height: 900,
        alt: "Fachada de Cerrajería Ovalle Automotriz en Mazatlán",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: seoTitle,
    description: seoDescription,
    images: [ogImage],
  },
  icons: {
    icon: [
      { url: `${SITE_URL}/favicon.ico` },
      {
        url: `${SITE_URL}/favicon-16x16.png`,
        type: "image/png",
        sizes: "16x16",
      },
      {
        url: `${SITE_URL}/favicon-32x32.png`,
        type: "image/png",
        sizes: "32x32",
      },
      {
        url: `${SITE_URL}/favicon-48x48.png`,
        type: "image/png",
        sizes: "48x48",
      },
      {
        url: `${SITE_URL}/favicon-96x96.png`,
        type: "image/png",
        sizes: "96x96",
      },
      {
        url: `${SITE_URL}/favicon-192x192.png`,
        type: "image/png",
        sizes: "192x192",
      },
      {
        url: `${SITE_URL}/favicon-512x512.png`,
        type: "image/png",
        sizes: "512x512",
      },
    ],
    shortcut: `${SITE_URL}/favicon.ico`,
    apple: [
      {
        url: `${SITE_URL}/apple-touch-icon.png`,
        type: "image/png",
        sizes: "180x180",
      },
    ],
  },
  manifest: `${SITE_URL}/site.webmanifest`,
  appleWebApp: {
    capable: true,
    title: siteName,
    statusBarStyle: "black-translucent",
  },
};

const automotiveBusinessJsonLd = {
  "@context": "https://schema.org",
  "@type": ["Locksmith", "LocalBusiness"],
  "@id": `${SITE_URL}/#business`,
  name: business.name,
  url: canonicalUrl,
  description: business.description,
  image: [ogImage, siteLogoUrl],
  logo: siteLogoUrl,
  foundingDate: "1980-01-03",
  geo: {
    "@type": "GeoCoordinates",
    latitude: business.coordinates.lat,
    longitude: business.coordinates.lng,
  },
  areaServed: { "@type": "City", name: "Mazatlán" },
  knowsAbout: [
    "Duplicado de llaves automotrices",
    "Programación de llaves con chip",
    "Programación de controles automotrices",
    "Llaves inteligentes y de presencia",
    "Apertura de vehículos",
    "Reparación de llaves y controles",
  ],
  address: {
    "@type": "PostalAddress",
    ...businessAddress,
  },
  telephone: [business.phone, business.alternatePhone].map(
    (phone) => `+52 ${phone}`,
  ),
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "https://schema.org/Monday",
        "https://schema.org/Tuesday",
        "https://schema.org/Wednesday",
        "https://schema.org/Thursday",
        "https://schema.org/Friday",
      ],
      opens: "09:00",
      closes: "19:00",
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: "https://schema.org/Saturday",
      opens: "09:00",
      closes: "17:00",
    },
  ],
  hasMap: businesses[0].mapsUrl,
  sameAs: SOCIAL.map((s) => s.href),
};

const faqPageJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  })),
};

/** Google Tag Manager. Pegado tal cual desde el panel de Google del propietario. */
const GTM_ID = "GTM-PRZMB748";

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-MX">
      <body>
        <Script
          src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`}
          strategy="afterInteractive"
        />
        <Script id="gtm-init" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
        </Script>
        {children}
        <Analytics />
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD is generated from static local business data.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(automotiveBusinessJsonLd),
          }}
        />
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: FAQ JSON-LD is generated from static local data.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPageJsonLd) }}
        />
      </body>
    </html>
  );
}
