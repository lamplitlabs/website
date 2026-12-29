import type { Metadata } from "next";

const SITE_URL = "https://www.lamplitlabs.com";

// Metadata for a page under the homepage. Next.js replaces the layout's
// openGraph and twitter objects whole, and a page that sets neither shares the
// homepage's preview (docs/features/page-share-previews.md).
export function pageMetadata({
  path,
  title,
  description,
}: {
  path: `/${string}`;
  title: string;
  description: string;
}): Metadata {
  const url = `${SITE_URL}${path}`;
  const shareTitle = `${title} | Lamplit Labs`;
  const image = { url: "/og-image.png", width: 1200, height: 630, alt: "Lamplit Labs - Practical Tools for Real Problems" };

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: shareTitle,
      description,
      url,
      siteName: "Lamplit Labs",
      type: "website",
      locale: "en_US",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description,
      images: [image.url],
    },
  };
}
