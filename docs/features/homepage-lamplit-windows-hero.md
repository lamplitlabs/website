# Feature: Homepage "lamplit windows" hero and calmer page chrome

**Date:** 2026-12-07  
**Status:** Built, in review (pull request from `hive/chat-chat-20261207T050324-fc31e2`)  
**Owner:** Lamplit Labs  
**Decision:** [`docs/decisions/2026-12-07-people-first-homepage.md`](../decisions/2026-12-07-people-first-homepage.md)  
**Superseded in part (2026-12-08):** the drawn windows were replaced by photographs, see [`homepage-photo-hero.md`](homepage-photo-hero.md). `components/home/hero-windows.tsx` no longer exists. The stories, their tie to the catalogue, the pause rules and the calmer page chrome described here stand.

## Overview

The homepage hero shows the people the products are built for. Beside the
headline stands a building at night with six lit windows. Behind each window a
person is at work under a lamp: a doctor rehearsing a patient conversation,
someone studying for the citizenship test, a learner speaking German to a phone,
a developer, a cloud architect, a team running its own AI model. One window at a
time is brought forward, and a caption says who the person is, what they are
doing and which product they have open, with a link to that product.

The rest of the page keeps its content and order and loses the effects that made
it read as a template.

## User Story

**As a** first-time visitor  
**I want to** see who uses what Lamplit Labs builds  
**So that** I understand in a few seconds that these are real tools for real people, and can go to the one that concerns me

## Requirements

### Functional Requirements

- Six stories, each tied to one catalogue product by slug
  (`lib/hero-stories.ts`). The caption's product name and status ("Live",
  "In development") are read from `lib/site-data.ts`, never typed by hand.
- The first story is rendered in the static HTML, so the hero is complete
  without JavaScript.
- The story advances on its own every 7 seconds. It stops advancing:
  - while the pointer is over the scene or the caption,
  - while keyboard focus is inside the hero's story area,
  - while the browser tab is hidden,
  - after the visitor presses "Pause stories" (until "Play stories"),
  - always, when the visitor asks for reduced motion.
- A visitor can pick a story with the story buttons (a tab list: arrow keys,
  Home and End move between stories) or by clicking a window.
- Hero destinations stay: `#products`, `#our-story`, `#ai`.
- The hero paragraph keeps naming every product area the catalogue backs
  (`tests/hero-copy.test.mjs`).
- The facts under the hero that are counts (products, live products) are
  computed from the catalogue.

### Non-Functional Requirements

- No new dependency; `package-lock.json` is not touched.
- Motion: every looping animation and the auto-advance are off under
  `prefers-reduced-motion: reduce`; nothing flashes.
- Accessibility: the scene has a text alternative; the caption is a tab panel
  that is announced politely only when the visitor changed it or paused it;
  every control has a name and a visible focus ring; text meets WCAG AA.
- Layout: no sideways scroll from 320 px up; the hero, with its pause control,
  fits a 1440 x 900 and a 1280 x 720 window. On a tablet the picture stops
  growing at 34rem so its caption stays beside it.
- Stillness: all six captions lie in one place and only the one in front
  shows, so the caption is as tall as the longest story at every width and
  neither the picture nor the headline moves when the story changes. Hidden
  captions are invisible to the keyboard and to screen readers.
- Themes: light and dark. The night scene keeps its own dark palette in both.

## Acceptance Criteria

- [x] `npm run check` passes (172 tests as of 2026-12-07).
- [x] `tests/hero-stories.test.mjs`: every story names a catalogue product; no
      story text uses a retired product word; the stylesheet switches the
      animations off under reduced motion; the component offers a pause control.
- [x] The exported `out/index.html` contains the first story's sentence and a
      link to its product page.
- [x] Pictures at 1440 x 900 and 390 x 844, light and dark, show the hero and
      each changed section without overflow, and the browser console is clean.
      Sideways scroll was also measured as 0 at 320, 768, 1024, 1280, 1366 and
      1920 px wide.
- [x] A browser script drove the built page: the story advances on its own,
      holds under the pointer and under keyboard focus, pauses and plays, moves
      with the arrow keys, Home and End, and stands still under reduced motion
      (27 checks as of 2026-12-07).

## Implementation Notes

- `lib/hero-stories.ts` is plain data without imports, so a test can load it the
  way `tests/hero-copy.test.mjs` loads `lib/site-data.ts`.
- `components/home/hero-stories.tsx` is the one client component (state: active
  story, paused). `components/home/hero-windows.tsx` holds the drawing and stays
  free of state.
- Shared section heading: `components/home/section-heading.tsx`. Sections keep
  their ids (`our-story`, `ai`, `products`, `journey`, `about`, `contact`) so
  the navigation, the footer links and the section tracking keep working.
- Story sentences describe a situation, not a customer: no names, quotes or
  figures beyond what the catalogue holds.
- Counts drift: state any suite size as "N as of YYYY-MM-DD".

## What changes outside the hero

| Part | Before | After |
|------|--------|-------|
| Header | floating rounded bar; the line under the current link started at the link's middle and ran past its right edge | full-width bar, hairline once scrolled; the line sits under the link and grows from its middle |
| Section headings | centred pill above a centred title | one small label and a title, same style on every section |
| Our story | faint drawing (with a stale "career" label) and three boxes | the definition set large, the reason for the name in plain paragraphs |
| Who we are | four identical icon boxes | four short statements on hairlines, no boxes |
| Contact | one large centred glass card with seven pills | heading and purpose on the left, address and reply note on the right, quiet links |
| Lamplit Light, Products, Journey | | content unchanged; the heading follows the shared style, and Lamplit Light and Products share the page's 1280 px column |
| Footer | narrower than the page on the homepage; tagline "Practical tools and AI you can run where you are - small software that illuminates the path forward." | as wide as the page on the homepage; tagline "Practical tools for real problems, and AI you can run where you are." The `/ai` and `/privacy` pages use the same footer and show the new tagline at their old width |
| Hero social icons | a row of icons under the hero (`components/social-bar.tsx`) | removed from the hero; the same links stay in Contact and the footer |
| Headline accent | amber with a neon glow | amber, no glow. The `/ai` page uses the same accent style, so its headline loses the glow too |
| Hero background | a cone of light from above (`hero-lamplight`, shared with `/ai`), film grain on top | one quiet wash from the side the windows stand on (`hero-windows-light`, homepage only), no grain. `/ai` keeps `hero-lamplight` as it was |
| Hero actions | "Explore products", "Our story", a third text link "Meet Lamplit Light", an icon-only scroll arrow | "Explore products" and "Our story"; Lamplit Light is reached by the "New: Lamplit Light" line above the headline and by its window |
| Hero trust line | "built in Germany · used worldwide · free where possible" | four facts: products and live products (counted from the catalogue), "2020, building since", "Germany, where we build" |

Other pages, compared with the build of `b8eb55e` as whole-page pictures, pixel
by pixel, at 1440 and 390 px in both themes (2026-12-07): `/products/hive`,
`/products/light` and the not-found page are identical; `/privacy` differs only
in the footer's tagline; `/ai` differs only in the headline's glow and the
footer's tagline.

## Related Decisions

- [`docs/decisions/2026-12-07-people-first-homepage.md`](../decisions/2026-12-07-people-first-homepage.md)

## Rollback Plan

See [`docs/plans/2026-12-07-people-first-homepage.md`](../plans/2026-12-07-people-first-homepage.md):
revert the one pull request. No data, dependency or deployment setting changes.
