import type { Metadata } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import { CookieConsent } from "@/components/cookie-consent";
import { GoogleAnalytics } from "@/components/google-analytics";
import {
  contactEmail,
  isProductInDevelopment,
  productCreativeWorkStatus,
  products,
  socialLinks,
} from "@/lib/site-data";
import { Providers } from "./providers";
import "./globals.css";

// The fonts live in the repository so a build never waits for Google Fonts
// (docs/features/self-hosted-fonts.md). The range is Google's Latin subset,
// which is what the two files hold. next/font needs it written out each time.
// The "... Fallback" faces, shown while the files load, are in globals.css.
const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  weight: "100 900",
  style: "normal",
  adjustFontFallback: false,
  fallback: ["Inter Fallback"],
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
});
const fraunces = localFont({
  src: "./fonts/fraunces-latin.woff2",
  weight: "100 900",
  style: "normal",
  variable: "--font-display",
  adjustFontFallback: false,
  fallback: ["Fraunces Fallback"],
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
});

export const metadata: Metadata = {
  title: {
    default: "Lamplit Labs - Practical Tools for Real Problems",
    template: "%s | Lamplit Labs",
  },
  description:
    "Lamplit Labs builds practical tools that solve real problems, including Forge (custom small AI models you can self-host), the offline German tutor Eszett, Kenntnistrainer, Fachsprachprüfung, Leben in Deutschland, Developer Tools, the open-source agent harness Hive, the animated greeting cards Amistio, EDMX Tools, Azure Draw.io Assets, and Azure Compliance Matrix.",
  metadataBase: new URL("https://www.lamplitlabs.com"),
  // AdSense site verification only: no ad script is loaded on this site.
  other: { "google-adsense-account": "ca-pub-2889277787752693" },
  keywords: [
    "Lamplit Labs",
    "lamplitlabs",
    "Forge",
    "Forge by Lamplit Labs",
    "sovereign AI",
    "small language models",
    "on-device AI",
    "transformers.js",
    "self-hosted AI models",
    "Kenntnistrainer",
    "Kenntnisprüfung",
    "KP exam",
    "Fachsprachprüfung",
    "FSP",
    "Leben in Deutschland",
    "Einbürgerungstest",
    "German citizenship test",
    "Eszett",
    "German tutor",
    "learn German",
    "offline AI tutor",
    "Developer Tools",
    "JSON formatter",
    "Base64 encoder",
    "UUID generator",
    "Hive",
    "Amistio",
    "animated greeting cards",
    "agent harness",
    "coding agents",
    "open-source AI agents",
    "EDMX Tools",
    "OData",
    "Azure Draw.io Assets",
    "Azure icons",
    "Draw.io",
    "Azure Compliance Matrix",
    "Azure compliance",
    "ISO 27001",
    "SOC compliance",
    "HIPAA",
    "PCI DSS",
  ],
  authors: [{ name: "Lamplit Labs", url: "https://www.lamplitlabs.com" }],
  creator: "Lamplit Labs",
  publisher: "Lamplit Labs",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "https://www.lamplitlabs.com",
  },
  openGraph: {
    title: "Lamplit Labs - Practical Tools for Real Problems",
    description:
      "Lamplit Labs builds Forge (custom small AI models you can self-host), the offline German tutor Eszett, the open-source agent harness Hive, the animated greeting cards Amistio, and practical tools across education, developer workflows, and Azure compliance.",
    url: "https://www.lamplitlabs.com",
    siteName: "Lamplit Labs",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Lamplit Labs - Practical Tools for Real Problems",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lamplit Labs - Practical Tools for Real Problems",
    description:
      "Lamplit Labs builds Forge (custom small AI models you can self-host), the offline German tutor Eszett, the open-source agent harness Hive, the animated greeting cards Amistio, and practical tools across education, developer workflows, and Azure compliance.",
    images: ["/og-image.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/manifest.json",
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Lamplit Labs",
  url: "https://www.lamplitlabs.com",
  logo: "https://www.lamplitlabs.com/icon-512.png",
  description:
    "A technology organization building Forge, custom small AI models you can self-host, and practical products for medical exam prep, citizenship, developer workflows, and Azure compliance.",
  foundingDate: "2020",
  sameAs: Object.values(socialLinks),
  contactPoint: {
    "@type": "ContactPoint",
    email: contactEmail,
    contactType: "customer support",
  },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Lamplit Labs",
  url: "https://www.lamplitlabs.com",
  description:
    "Lamplit Labs builds Forge, custom small AI models you can self-host, and practical tools for education, developer workflows, and compliance.",
  publisher: {
    "@type": "Organization",
    name: "Lamplit Labs",
    url: "https://www.lamplitlabs.com",
  },
};

const productJsonLd = products.map((product) => ({
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: product.schema?.name ?? product.name,
  // An in-development product's domain is not launched yet, so structured
  // data points at the internal product page until the product goes live.
  url: isProductInDevelopment(product)
    ? `https://www.lamplitlabs.com/products/${product.slug}`
    : (product.canonicalUrl ?? product.url),
  applicationCategory:
    product.schema?.applicationCategory ?? "UtilitiesApplication",
  description: product.metaDescription ?? product.longDescription,
  creativeWorkStatus: productCreativeWorkStatus(product),
  featureList: product.schema?.featureList,
  operatingSystem: product.operatingSystem ?? "Web",
  creator: {
    "@type": "Organization",
    name: "Lamplit Labs",
    url: "https://www.lamplitlabs.com",
  },
}));

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <Script
          defer
          data-domain="lamplitlabs.com"
          src="https://plausible.io/js/script.js"
          strategy="afterInteractive"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        {productJsonLd.map((item, index) => (
          <script
            key={index}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(item) }}
          />
        ))}
      </head>
      <body className={`${inter.className} ${fraunces.variable}`}>
        <Providers>
          {children}
          <GoogleAnalytics />
          <CookieConsent />
        </Providers>
      </body>
    </html>
  );
}
