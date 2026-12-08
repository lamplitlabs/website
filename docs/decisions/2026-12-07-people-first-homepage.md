# Decision: People-first homepage with a "lamplit windows" hero

**Date:** 2026-12-07  
**Status:** Accepted (owner request of 2026-12-07; the owner reviews the result through the before/after report on the pull request). Superseded in part on 2026-12-08: the drawn scene (Option 3) gave way to photographs, see [`2026-12-08-photographs-of-people-on-homepage.md`](2026-12-08-photographs-of-people-on-homepage.md). The rest stands.  
**Authors:** Owner (request), hub session `chat-20261207T050324-fc31e2` (approach)  
**Affects:** Homepage (`app/page.tsx`, `components/home/*`), shared styles (`app/globals.css`)

## Problem

The owner's words: the journey and the content are good, but the site "doesn't
feel good, doesn't sound serious"; large companies show people and how their
lives change, and this site should do better at that.

What the page showed on 2026-12-07 (main at `b8eb55e`):

- The hero's picture was a glowing globe with orbit rings. It is decoration: it
  says nothing about who uses the products or why.
- Effects that read as a template rather than a company: a neon glow on the
  headline, a pinging "New" pill with a shimmer, a bouncing arrow, three
  competing buttons and a row of social icons inside the hero, and a floating
  rounded header.
- Every section opened the same way (a centred pill, a centred title) and two of
  them ("Our story", "Who we are") were grids of identical bordered boxes.
- The "Our story" drawing still carried the label "career", a product area that
  was removed from the catalogue (the hero copy is guarded against that word by
  `tests/hero-copy.test.mjs`, the drawing was not).
- Copy that describes mood instead of fact ("no hype", "no fluff", "illuminates
  the path forward").

## Options Considered

### Option 1: Photographs or video of people

**Pros:**
- Closest to what large companies do.

**Cons:**
- The repository holds no licensed imagery, and an agent cannot verify the rights
  to stock material or get a release from a real user.
- Heavy assets on a static export while the performance question
  ([open question 2](../context/open-questions.md)) and the image-optimisation
  question (open question 4) are unanswered.

### Option 2: An animation library with bought character animations (Lottie, Rive, framer-motion)

**Pros:**
- Rich motion with little drawing.

**Cons:**
- A new dependency and a lockfile change (a gate in
  [`queue-rules.md`](../context/queue-rules.md) that needs its own ADR).
- Third-party artwork with its own licence, and a look shared with every other
  site that bought the same pack.

### Option 3: A scene drawn in SVG and animated with CSS (chosen)

**Pros:**
- No dependency, no binary asset, a few kilobytes in the page.
- The picture can be made of the brand's own idea: "lamplit" means lit by a lamp,
  so the hero is a building at night whose lit windows each show a person using
  one product.
- Every window is tied to a catalogue entry by slug, so the picture cannot
  promise a product that does not exist.
- Works without JavaScript, honours `prefers-reduced-motion`, and can be paused.

**Cons:**
- Drawn figures are simpler than photographs.
- The scene is code that has to be kept in step with the catalogue (guarded by a
  test).

### Option 4: Keep the globe, polish type and spacing only

**Pros:**
- Smallest change.

**Cons:**
- Does not answer the request: still no people on the page.

## Decision

We have decided to **make the homepage people-first with a drawn, animated
"lamplit windows" hero (Option 3) and calmer page chrome** because:

1. It shows people and what the products change for them, which is what the
   owner asked for, with material the repository can own outright.
2. It needs no dependency, no licence and no answer to an open intake question.
3. The picture is the company's name made visible, so it could not belong to
   another company.

What stays as it is: the section order, the catalogue, the Lamplit Light
section, the product grid, the journey timeline, the footer, every destination
and every guarded sentence (hero product claims, contact reply note, copy-email
button). The headline "Practical tools for real problems" stays too: it is the
line the page title, the manifest and the README already use.

## Consequences

**Positive:**
- A first-time visitor sees who the products are for before reading a word.
- One heading style across the page; fewer boxes; no glow effects.
- The stale "career" label disappears with the old drawing.

**Negative:**
- The hero carries more code than the globe did (one client component, one
  stylesheet, one data file).
- An auto-advancing story needs care for accessibility: it must pause on hover,
  on keyboard focus, on request and under reduced motion.

**Neutral:**
- The social icons leave the hero; they remain in the contact section and the
  footer.
- The icon-only scroll arrow of
  [`hero-scroll-link-accessibility.md`](../features/hero-scroll-link-accessibility.md)
  is removed; "Our story" remains as a labelled button.
- `components/hero-globe.tsx`, `components/home/hero-scene.module.css`,
  `components/lamplit-illustration.tsx` and `components/social-bar.tsx` are
  deleted. The globe part of the
  2026-09-11 visual refresh in
  [`lamplit-light-ai-section.md`](../features/lamplit-light-ai-section.md) is
  superseded by this decision; the rest of that refresh stands.

## Implementation Notes

- Feature spec: [`docs/features/homepage-lamplit-windows-hero.md`](../features/homepage-lamplit-windows-hero.md).
- Plan and rollback: [`docs/plans/2026-12-07-people-first-homepage.md`](../plans/2026-12-07-people-first-homepage.md).
- Story sentences describe a situation a product is built for. They are not
  testimonials: no names, no quotes, no numbers that the catalogue does not
  hold.

## Related Decisions

- [`2026-09-10-lamplit-light-name-and-homepage-ai-section.md`](2026-09-10-lamplit-light-name-and-homepage-ai-section.md) - the homepage AI section and its place in the navigation (unchanged).
- [`../memory/2026-09-11-public-copy-describes-outcomes-not-method.md`](../memory/2026-09-11-public-copy-describes-outcomes-not-method.md) - copy describes outcomes, not method (followed).

## References

- WAI-ARIA Authoring Practices, "Auto-Rotating Tabbed Carousel" (pause control, stop on focus and hover).
- WCAG 2.2, 2.2.2 Pause, Stop, Hide; 2.3.3 Animation from Interactions.
