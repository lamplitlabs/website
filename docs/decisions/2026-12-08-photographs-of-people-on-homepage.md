# Decision: Photographs of people lead the homepage

**Date:** 2026-12-08  
**Status:** Accepted (owner picked this direction on 2026-12-08 from three pictured takes; the owner reviews the result through the before/after report on the pull request)  
**Authors:** Owner (request and pick), hub session `chat-20261208T054249-f44100` (approach)  
**Affects:** Homepage (`app/page.tsx`, `components/home/*`), shared styles (`app/globals.css`), new binary assets (`public/people/*`)  
**Supersedes:** the choice of a drawn scene in [`2026-12-07-people-first-homepage.md`](2026-12-07-people-first-homepage.md) (its Option 3). Everything else in that decision stands: the six stories, their tie to the catalogue, the pause control, the calmer page chrome.

## Problem

On 2026-12-07 the hero's globe was replaced with six drawn "lamplit windows".
The owner reviewed it the same day ("it still looks basic ... you are allowed
to do a complete overhaul") and again on 2026-12-08 ("I am still not satisfied.
Make it professional").

What the page showed on 2026-12-08 (main at `cf811b2`):

- The people are small flat drawings inside a dark box that fills less than a
  third of the first screen. They read as an illustration exercise, not as the
  people the products are for.
- The first screen is mostly white space and text; nothing on it has the weight
  a company site's opening picture has.
- Below the hero the page opens with a dictionary entry, so a visitor scrolls a
  full screen before seeing who the products serve.

## Options Considered

The three options were built as static pages in the site's own fonts and
colours and shown to the owner side by side (`option-a.png`, `option-b.png`,
`option-c.png` in the session's artifacts).

### Option A: People, full screen (chosen by the owner)

A photograph fills the hero and changes with each of the six stories. Under it,
one photo card per audience with the products built for it.

**Pros:**
- The closest to what the owner asked for twice: what large companies do.
- The picture carries the first screen; the words sit on it.
- Keeps yesterday's stories, their catalogue tie and their controls.

**Cons:**
- Binary assets in the repository (about 1.5 MB in total, see Consequences).
- Stock photographs show models, not customers; the page has to say so.

### Option B: The products, shown

A light page led by real screens of the live products; no people.

**Pros:** only the company's own material; nothing to license.  
**Cons:** drops the people the owner asked for; screenshots go stale when a product's site changes.

### Option C: Person and product together

A dark page where each story pairs a photograph with the product's screen.

**Pros:** shows both.  
**Cons:** two pictures compete in every story; both the licence note of A and the staleness of B apply.

## Decision

**Option A.** The homepage hero is a full-bleed photograph that changes with
the story in front. Directly under the hero's facts a new section, "Who we
build for", shows one photo card per audience with links to the products built
for it.

Yesterday's decision turned photographs down for two reasons. Both are
answered here, neither by assumption:

1. *"An agent cannot verify the rights to stock material."* Every photograph
   comes from Burst (burst.shopify.com). Each photo page states its licence, and
   the licence text was read on 2026-12-08: the Burst licence and CC0 both allow
   free commercial use, modification and no attribution. The Burst terms add one
   rule for photographs of identifiable people: they must not be used in a way
   that could embarrass the person or damage their reputation. The page
   therefore presents them as situations, never as customers, and says in
   plain words that the photographs show models. Source, photographer and
   licence of every file are listed in the feature spec.
2. *"Heavy assets while open questions 2 and 4 are unanswered."* This decision
   does not answer either question. No image loader, build step or dependency
   is added: the files are WebP, sized by hand once, with a smaller crop for
   phones, and only the first story's photograph is in the HTML. If the owner
   later sets a performance budget
   ([open question 2](../context/open-questions.md)) or picks an optimisation
   approach (open question 4), the files are made again to fit it.

## Consequences

- `public/people/` holds 16 WebP files: six hero photographs in a wide and a
  phone crop, and four card photographs. Sizes are listed in the feature spec.
- A first-time visitor on a desktop downloads one hero photograph with the
  page and the next story's photograph after the page has loaded; the others
  load only when their story comes up.
- `components/home/hero-windows.tsx` (the drawings) is deleted.
- The catalogue's cards had been dark, tilting 3D surfaces since 2026-09-11
  (`docs/features/lamplit-light-ai-section.md`, "immersive" refresh). Beside
  photographs and plain photo cards they read as a different site, so they are
  drawn as flat cards in the theme's surface, and `components/tilt-surface.tsx`
  is deleted with its last caller. Their content, links, badges and class
  names are unchanged.
- The hero's words stand on the photograph only from 1024 px. Narrower windows
  show too little of a photograph's width to keep the person clear of the
  words, so there the photograph stands above them.
- The homepage header is drawn in white while it lies over the photograph and
  returns to the theme's colours once the page has moved. A dark band sized in
  rem lies behind it; with a band sized in per cent the navigation measured
  2.2:1 on the brightest photograph, with the rem band every word on every
  photograph meets WCAG AA (figures in the feature spec).
- The hero is dark in both themes: it is a picture, not a surface of the page.
- Photographs of people need a text alternative. Each story's `picture` field
  in `lib/hero-stories.ts` now describes its photograph.

## Implementation Notes

- Feature spec: [`docs/features/homepage-photo-hero.md`](../features/homepage-photo-hero.md).
- Plan and rollback: [`docs/plans/2026-12-08-photo-homepage.md`](../plans/2026-12-08-photo-homepage.md).
- The stories remain situations a product is built for: no names, no quotes, no
  figures (guarded by `tests/hero-stories.test.mjs`).

## Related Decisions

- [`2026-12-07-people-first-homepage.md`](2026-12-07-people-first-homepage.md) - people first, calm chrome (stands; its drawn scene is superseded).
- [`2026-09-10-lamplit-light-name-and-homepage-ai-section.md`](2026-09-10-lamplit-light-name-and-homepage-ai-section.md) - the AI section stays between "Our story" and the catalogue.
- [`../memory/2026-09-11-public-copy-describes-outcomes-not-method.md`](../memory/2026-09-11-public-copy-describes-outcomes-not-method.md) - copy describes outcomes, not method (followed).

## References

- Burst licence: https://www.shopify.com/stock-photos/licenses/shopify-some-rights-reserved
- Burst Creative Commons (CC0) licence: https://www.shopify.com/stock-photos/licenses/creative-commons
- Burst terms of service (identifiable people): https://www.shopify.com/stock-photos/legal/terms
- WAI-ARIA Authoring Practices, "Auto-Rotating Tabbed Carousel".
- WCAG 2.2: 1.1.1 Non-text Content, 1.4.3 Contrast, 2.2.2 Pause, Stop, Hide, 2.5.8 Target Size.
