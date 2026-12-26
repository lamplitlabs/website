# Self-hosted fonts

The site's two typefaces, Inter (text) and Fraunces (headings), are files in
`app/fonts/`, loaded with `next/font/local` in `app/layout.tsx`.

## Why

`next/font/google` downloads the fonts during every `next build`. A production
build sets no timeout on that request, so a bad connection can stall it. On
2026-12-26 the daily check (`tools/verify.sh`) logged `read ECONNRESET` retries
in the build step and was stopped after 14,924 seconds. With the network
blocked, the same build failed with "Failed to fetch `Inter` from Google Fonts".

## Behaviour

- `next build` needs no network.
- Visitors get the same two Latin font files as before, from our own domain.
- While the files load, text uses Arial and Times New Roman, resized by the
  "Inter Fallback" and "Fraunces Fallback" faces in `app/globals.css`. Their
  numbers are the ones `next/font/google` generated. Those `next/font/local`
  works out differ and made the phone homepage 130 px taller during loading.

## Limits

- Only the Latin subset is included. Google's build also offered Latin
  Extended, Vietnamese, Greek and Cyrillic files (Fraunces: the first two). No
  page used them on 2026-12-26. Text in those scripts would show in the
  fallback font until its subset is added.
- Font updates no longer arrive by themselves. To update, replace the `.woff2`
  file with Google's current Latin variable file (Fraunces with the `opsz`
  axis), and check the `unicode-range` and the fallback numbers.

Both fonts use the SIL Open Font License 1.1. Its text must stay beside them
(`OFL-inter.txt`, `OFL-fraunces.txt`).

`tests/fonts.test.mjs` guards this. Rollback: revert the commit.
