import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import "./globals.css";
import { businesses } from "@/data/businesses";
import { faqs } from "@/data/faq";
import {
  SITE_URL,
  businessAddress,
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
    default: "Cerrajería Ovalle | Historia y Cerrajería Automotriz en Mazatlán",
    template: `%s | ${siteName}`,
  },
  description: siteDescription,
  alternates: {
    canonical: canonicalUrl,
  },
  keywords: [
    "cerrajería automotriz Mazatlán",
    "historia de Cerrajería Ovalle",
    "llaves automotrices",
    "programación de chips",
    "controles automotrices",
    "apertura de vehículos",
  ],
  openGraph: {
    title: "Cerrajería Ovalle | Historia y Cerrajería Automotriz en Mazatlán",
    description: siteDescription,
    type: "website",
    locale: "es_MX",
    siteName,
    url: `${SITE_URL}/`,
    images: [{ url: siteLogoUrl, width: 1010, height: 577, alt: siteName }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Cerrajería Ovalle | Historia y Cerrajería Automotriz en Mazatlán",
    description: siteDescription,
    images: [siteLogoUrl],
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-16x16.png", type: "image/png", sizes: "16x16" },
      { url: "/favicon-32x32.png", type: "image/png", sizes: "32x32" },
      { url: "/favicon-48x48.png", type: "image/png", sizes: "48x48" },
      { url: "/favicon-96x96.png", type: "image/png", sizes: "96x96" },
      { url: "/favicon-192x192.png", type: "image/png", sizes: "192x192" },
      { url: "/favicon-512x512.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-touch-icon.png", type: "image/png", sizes: "180x180" },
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
  image: siteLogoUrl,
  logo: siteLogoUrl,
  address: {
    "@type": "PostalAddress",
    ...businessAddress,
  },
  telephone: [businesses[0].phone, businesses[0].alternatePhone].map(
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
  sameAs: [
    "https://www.tiktok.com/@cerrajeriaovalle?_r=1&_t=ZS-98bhKBvHvSy",
    "https://www.facebook.com/share/1GHxq9U5rx/?mibextid=wwXIfr",
  ],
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
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: FAQ JSON-LD is generated from static local data.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPageJsonLd) }}
        />
      </body>
    </html>
  );
}
