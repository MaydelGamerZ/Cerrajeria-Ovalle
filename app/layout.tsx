import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import "@fontsource-variable/bricolage-grotesque/standard.css";
import "@fontsource-variable/jetbrains-mono/wght.css";
import "./globals.css";
import { businesses } from "@/data/businesses";
import { faqs } from "@/data/faq";
import {
  SITE_URL,
  businessAddress,
  siteLogoUrl,
  siteName,
} from "@/lib/constants";

const canonicalUrl = `${SITE_URL}/`;
const business = businesses[0];
const seoDescription = `${siteName}: apertura, recuperación, fabricación, duplicado, programación y reparación de llaves y controles automotrices en Mazatlán. Tel. ${business.phone} / ${business.alternatePhone}. Lunes a viernes 9:00 a. m.–7:00 p. m.; sábados 9:00 a. m.–5:00 p. m.; domingos cerrado.`;

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f3f5f0",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default:
      "Cerrajería Ovalle Automotriz Mazatlán | Cerrajería Automotriz en Mazatlán",
    template: `%s | ${siteName}`,
  },
  description: seoDescription,
  alternates: {
    canonical: canonicalUrl,
  },
  keywords: [
    "cerrajería automotriz Mazatlán",
    "duplicado de llaves Mazatlán",
    "llaves inteligentes",
    "llaves automotrices",
    "programación de llaves con chip",
    "controles automotrices",
    "apertura de vehículos",
  ],
  openGraph: {
    title:
      "Cerrajería Ovalle Automotriz Mazatlán | Cerrajería Automotriz en Mazatlán",
    description: seoDescription,
    type: "website",
    locale: "es_MX",
    siteName,
    url: canonicalUrl,
    images: [{ url: siteLogoUrl, width: 1010, height: 577, alt: siteName }],
  },
  twitter: {
    card: "summary_large_image",
    title:
      "Cerrajería Ovalle Automotriz Mazatlán | Cerrajería Automotriz en Mazatlán",
    description: seoDescription,
    images: [siteLogoUrl],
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
    statusBarStyle: "default",
  },
};

const automotiveBusinessJsonLd = {
  "@context": "https://schema.org",
  "@type": ["Locksmith", "LocalBusiness"],
  "@id": `${SITE_URL}/#business`,
  name: business.name,
  url: canonicalUrl,
  description: business.description,
  image: siteLogoUrl,
  logo: siteLogoUrl,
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
