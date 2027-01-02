# Feature: Homepage photograph hero and "Who we build for"

**Date:** 2026-12-08  
**Status:** Built, in review (pull request from `hive/chat-chat-20261208T054249-f44100`)  
**Owner:** Lamplit Labs  
**Decision:** [`docs/decisions/2026-12-08-photographs-of-people-on-homepage.md`](../decisions/2026-12-08-photographs-of-people-on-homepage.md)  
**Plan:** [`docs/plans/2026-12-08-photo-homepage.md`](../plans/2026-12-08-photo-homepage.md)  
**Replaces:** the drawn scene of [`homepage-lamplit-windows-hero.md`](homepage-lamplit-windows-hero.md). Its stories, pause rules and calmer page chrome stand.

## Overview

The homepage opens with a photograph of a person that fills the screen. The
headline, the paragraph and the two buttons stand on its dark left side; the
person stands on the right. A caption card says who the person is, what they are
doing and which product they have open, with a link to it. Six bars along the
foot name the six groups of people; the photograph and the caption change
together every seven seconds, or when a visitor picks a bar.

Under the hero, the company's four facts stand in a strip on the page, and a
new section, "Who we build for", shows one photo card per group of people with
links to the products built for that group.

The catalogue's cards are drawn in the theme's own surface and no longer tilt
under the pointer.

## User Story

**As a** first-time visitor  
**I want to** see, on the first screen, the kind of person these products are for  
**So that** I know within a few seconds whether one of them is for me, and can go straight to it

## Requirements

### Functional Requirements

- Six stories, each tied to one catalogue product by slug
  (`lib/hero-stories.ts`). The caption's product name and status ("live now",
  "in development") are read from `lib/site-data.ts`, never typed by hand.
- Each story has a photograph in two crops: `public/people/hero-<scene>.webp`
  (wide) and `public/people/hero-<scene>-phone.webp` (square, served below
  768 px through `<picture>`).
- The first story, with its photograph, is in the static HTML, so the hero is
  complete without JavaScript. No other hero photograph is in the HTML: the
  next story's photograph is fetched while its neighbour is in front, and a
  story's photograph is fetched when the pointer enters its bar.
- A new photograph fades in over the one before it, which stays where it was
  until it is covered: the picture never dips to black.
- The story advances when the bar of the story in front has filled (7 seconds).
  Nothing else advances it: there is no timer. It stops:
  - while a mouse pointer is over the caption or the bars,
  - while keyboard focus is inside them,
  - after the visitor presses "Pause stories" (until "Play stories"),
  - after the visitor picks a story (until "Play stories"),
  - always, when the visitor asks for reduced motion.
- The bars are a tab list (arrow keys, Home and End move between stories) and
  the caption is its tab panel.
- Hero destinations stay: `#products`, `#our-story`, `#ai`.
- The hero has no paragraph under its headline: the owner had it removed on
  2027-01-02 (`tests/hero-copy.test.mjs`).
- The facts under the hero that are counts (products, live products) are
  computed from the catalogue.
- "Who we build for" (`#who-we-build-for`, `lib/audiences.ts`): five cards (four until Amistio's
  *Friends and family* joined on 2026-12-14, [its spec](amistio-product-entry.md)): one row from
  1280px, two per row below with the fifth across the row, one column on a phone.
  Every catalogue product belongs to exactly one card. A card links to its
  first three products by the catalogue's name, marks a product that is not
  live as "in development", and says "+N more" (to `#products`) for the rest.
- Under the cards the page says: "The people in the photographs on this page
  are models, not customers."

### Non-Functional Requirements

- No new dependency; `package-lock.json` is not touched. Photographs are
  static WebP files, served as they are (the export does not optimise images;
  open question 4 in `docs/context/open-questions.md` is not answered here).
- Weight: a wide hero photograph is at most 160 kB, a phone crop at most
  80 kB, a card photograph at most 100 kB (guarded by the tests). The folder
  holds 16 files, 877 kB as of 2026-12-08. A first visit on a desktop fetches
  one hero photograph with the page (45 kB) and the second story's after it.
- Motion: the photograph's fade, the caption's fade and the bar are off under
  `prefers-reduced-motion: reduce`, and with the bar the rotation; the pause
  button is then hidden, because nothing is left to pause.
- Accessibility: each photograph is described in words in its caption (for
  screen readers; the picture itself is decorative to the tab panel). The
  caption is announced politely only while the rotation is paused. Every
  control has a name and a visible focus ring.
- Contrast: the words on the photograph and the header over it meet WCAG AA on
  every one of the six photographs (measured, see Acceptance Criteria). The
  band behind the header is sized in rem, as the header is.
- Layout: no sideways scroll from 320 px up.
  - Below 1024 px the photograph stands above the words (a phone and a tablet
    held upright show too little of its width to keep the person clear of the
    words).
  - From 1024 px the words stand on the photograph. The hero is as tall as the
    screen, at most 70% of the window's width and 60rem, so the side the
    person stands on is never cut away.
- Themes: the hero keeps its own dark palette in the light and the dark theme;
  it is a picture, not a surface of the page. The header is white while it
  lies over the hero and takes the theme's colours once the page has moved or
  the phone menu is open.

## The photographs

All photographs come from Burst (Shopify's free stock library). Each page
states its licence; both licences allow free commercial use and modification
without attribution. Read on 2026-12-08. Address of a photograph's page:
`https://www.shopify.com/stock-photos/photos/<page>`.

| File (`public/people/`) | Shows | Burst page | Photographer | Licence |
|---|---|---|---|---|
| `hero-doctor` | Doctors, Fachsprachprüfung | `a-doctor-smiles-while-holding-her-clipboard` | Shopify Partners | Burst |
| `hero-citizen` | Future citizens, Leben in Deutschland | `man-writing-in-notebook` | Matthew Henry | CC0 |
| `hero-learner` | German learners, Eszett | `woman-looks-at-her-cell-phone-near-a-bright-window` | Avelino Calvar Martinez | Burst |
| `hero-developer` | Developers, Hive | `developers-discussing-javascript-code` | Sarah Pflug | Burst |
| `hero-architect` | Cloud architects, Azure Compliance Matrix | `woman-at-whiteboard` | Matthew Henry | Burst |
| `hero-team` | Teams, Lamplit Light | `two-people-learning-to-code` | Shopify Photos | Burst |
| `card-doctors` | Doctors | `doctor-and-patient-in-a-doctors-office` | Shopify Partners | Burst |
| `card-citizens` | Future citizens | `modern-man-using-smartphone` | Sajjad Hussain M | Burst |
| `card-learners` | German learners | `woman-wears-headphones-with-one-hand-up-smiling` | Avelino Calvar Martinez | Burst |
| `card-developers` | Engineering teams | `programmer-focused-on-code` | Shopify Partners | Burst |
| `card-friends` | Friends and family (Amistio, added 2026-12-14) | `couple-on-a-park-bench-and-look-at-a-cell-phone` | Avelino Calvar Martinez | Burst |

- Burst licence: <https://www.shopify.com/stock-photos/licenses/shopify-some-rights-reserved>
- CC0 as Burst states it: <https://www.shopify.com/stock-photos/licenses/creative-commons>
- Burst's terms ask that an identifiable person is not shown in a way that
  could embarrass them or suggest they endorse something:
  <https://www.shopify.com/stock-photos/legal/terms>. The stories therefore
  describe a situation ("A doctor trained abroad rehearses ..."), carry no
  name, quote or figure, and the page says the people are models.

### Replacing a photograph

A photograph that replaces one of these has to meet what the layout relies on:

- **Hero, wide** (`hero-<scene>.webp`, 1920 x 1280, WebP, at most 160 kB): the
  person stands right of 60% of the width, the face in the upper half; the
  left half may be anything, it lies under the dark shade. Set the story's
  `focus` in `lib/hero-stories.ts` to the point that must stay in view when
  the window is narrower than the photograph.
- **Hero, phone** (`hero-<scene>-phone.webp`, 900 x 900, at most 80 kB): the
  face in the upper two thirds; the foot fades into the page.
- **Card** (`card-<key>.webp`, 800 x 1000, at most 100 kB): the face in the
  upper half; the lower half lies under the card's words.
- Write what the photograph shows into `picture` (it is read to screen-reader
  users), add the row to the table above with its licence, and keep the
  original out of the repository.

The files here were cut and converted with `cwebp` 1.6.0 from the 3200 px
originals (`-crop`, then `-resize`, with `-q` lowered until the file met its
budget).

## Acceptance Criteria

- [x] `npm run check` passes (178 tests as of 2026-12-08).
- [x] `tests/hero-stories.test.mjs` (9 tests): every story names a catalogue
      product and no product is told twice; no story reads as a testimonial;
      every story has both crops within the weight budget; the caption takes
      name and status from the catalogue; only the end of the bar advances the
      story and no timer exists; every animated class is switched off under
      reduced motion; the header's band is sized in rem and dark enough; the
      exported HTML holds the first story and only its photograph.
- [x] `tests/audiences.test.mjs` (4 tests): every catalogue product belongs to
      exactly one audience; every audience has its photograph within budget and
      trimmed, quote-free, figure-free words; names and status come from the
      catalogue; the exported HTML holds five cards with their links.
- [x] Looked at on the built static export, light and dark: 390 x 844,
      820 x 1100, 1024 x 768, 1180 x 820, 1440 x 900; all six stories at
      1024 x 768 (the narrowest overlay) with no face under the words.
- [x] Contrast measured on the built page for all six stories (the lightest
      pixel behind every text box against the text's colour): lowest ratio
      4.61:1 at 1440 x 900, 4.12:1 at 1024 x 768, 5.21:1 at 1280 x 720,
      3.92:1 at 1920 x 1080 (each of these is the amber words of the headline,
      60 px and larger, where AA asks 3:1), 6.29:1 at 820 x 1100 and 8.18:1 at
      390 px. Before the header's band was sized in rem the navigation
      measured 2.2:1 on the brightest photograph.
- [x] No sideways scroll at 390 px and 1440 px; browser console clean.
- [x] `/ai`, `/privacy`, a product page and the 404 page are pixel for pixel
      what they were (full page, 1440 px and 390 px, light and dark: 16 of 16
      identical). The homepage header is used by the homepage only.
- [x] Home route: 27.9 kB, 147 kB first-load JavaScript (was 31.1 kB, 151 kB).

## Implementation Notes

- `lib/hero-stories.ts`: story data (scene, slug, label, who, line, picture,
  focus). `lib/audiences.ts`: audience data (key, name, line, picture, slugs).
  Both are plain data without imports, so the tests load them directly.
- `components/home/hero-stories.tsx` and `.module.css`: photograph backdrop,
  shade, caption, bars, pause. `components/home/hero-section.tsx`: the words on
  the photograph and the facts strip.
- `components/home/audience-section.tsx` and `.module.css`: the photo cards.
- `app/globals.css`: `.on-photo` gives the words on a photograph their colours
  in both themes; `.site-header` is clear until `.site-header-scrolled`.
- `components/product-grid.tsx` and `.module.css`: theme-surface cards. The
  class names stay (`tests/routes.test.mjs` finds cards by them).
  `components/tilt-surface.tsx` is removed with its last caller.
- `components/home/hero-windows.tsx` (the drawings) is removed.
- Rollback: `git revert` of the one commit (see the plan).

## Mockups / Wireframes

The three takes the owner chose from (`option-a.png`, `option-b.png`,
`option-c.png`) and the before/after pictures are in the session's report,
linked from the pull request.
