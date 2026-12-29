# Feature: share previews for /ai, /privacy and /terms

## User Story

**As a** person who is sent a link to one of these pages
**I want** the preview to name that page and open it
**So that** I know what I was sent before I click

## Requirements

- Each page's `og:title`, `og:description`, `twitter:title` and `twitter:description` are its own title and description.
- `og:url` equals the page's canonical address.
- Site name, locale, type, card size and the image (`/og-image.png`) stay as on the homepage. Next.js replaces a parent's `openGraph` and `twitter` objects whole, so `lib/page-metadata.ts` writes all of them.
- `tests/routes.test.mjs` checks every exported route's `og:url` against its canonical link.

## Rollback

Revert the commit. The three pages show the homepage's preview again.

## Product pages: a picture in the preview

Social and chat apps do not draw an SVG `og:image`, so a product link showed no picture.

- `og:image` and `twitter:image` of every product page are a 1200x600 PNG of its cover, `public/covers/<name>.png`, with width, height and alt text.
- The page itself and its structured data keep the SVG cover.
- After changing a cover, run `tools/render-share-images.mjs`; `tests/share-images.test.mjs` fails until the PNG is redrawn.
- A live product's `og:url` is its own site, so an app that follows `og:url` shows that site's preview instead.

Rollback: revert the commit.
