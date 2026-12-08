# Work Plan: Photographs of people lead the homepage

**Date:** 2026-12-08  
**Goal:** The homepage opens with a full-screen photograph of the people the products serve and reads as a professional company's site  
**Owner:** Hub session `chat-20261208T054249-f44100` for the owner  
**Decision:** [`docs/decisions/2026-12-08-photographs-of-people-on-homepage.md`](../decisions/2026-12-08-photographs-of-people-on-homepage.md)  
**Spec:** [`docs/features/homepage-photo-hero.md`](../features/homepage-photo-hero.md)

## Objective

Replace the drawn windows with a full-bleed photograph per story, add a "Who we
build for" section of photo cards, and bring the rest of the homepage to the
same standard, without changing destinations, dependencies, the catalogue or
any guarded sentence.

## Success Criteria

- [x] `npm run check` passes (lint, typecheck, build, tests): 178 tests as of
      2026-12-08.
- [x] `tests/hero-stories.test.mjs` guards the photographs (every story has its
      files, a text alternative, a catalogue product) and keeps yesterday's
      guards (pause control, no timers, reduced motion).
- [x] Before and after pictures of the homepage at 1440 x 900 and 390 x 844, in
      light and dark, with a clean browser console and no sideways scroll
      (checked at 320, 360, 390, 768, 1024 and 1440 px).
- [x] Product, `/ai`, `/privacy` and 404 pages compared before and after: 16 of
      16 full-page pictures are pixel for pixel the same.
- [x] The before/after report (`hive report`) names nothing.

## Tasks

### Phase 1: Record

- [x] Before pictures from an untouched build of `cf811b2`.
- [x] Three pictured takes shown to the owner; the owner picked A.
- [x] Decision, feature spec and this plan.

### Phase 2: Photographs

- [x] Download the ten photographs from Burst, note photographer and licence
      (table in the feature spec).
- [x] Make the WebP files in `public/people/` (wide and phone crop per story,
      one portrait crop per audience card): 16 files, 877 kB.

### Phase 3: Build

- [x] `lib/hero-stories.ts`: label and photograph per story.
- [x] `components/home/hero-stories.tsx` and its stylesheet: photograph
      backdrop, caption card, story tabs.
- [x] `components/home/hero-section.tsx`: copy on the photograph, facts strip.
- [x] `lib/audiences.ts` and `components/home/audience-section.tsx`.
- [x] Header in white over the photograph (`app/globals.css`).
- [x] Delete `components/home/hero-windows.tsx`.
- [x] Review the rest of the homepage on the new build and fix what does not
      match the new standard. Found and fixed:
  - the catalogue's dark tilting cards read as a different site beside the
    photographs: drawn as flat theme cards, `components/tilt-surface.tsx`
    removed;
  - on a tablet held upright the words lay over the person's face: the words
    stand on the photograph only from 1024 px;
  - the navigation measured 2.2:1 over the brightest photograph: a dark band
    sized in rem lies behind the header, guarded by a test;
  - at 320 px the fact "Germany" pushed the page 6 px wide: its size follows
    the window;
  - on a phone the pill above the headline lay under the photograph's shade.
  The owner asked to leave the journey, about, contact and footer as they are.

### Phase 4: Verify

- [x] Tests updated (`tests/hero-stories.test.mjs` rewritten for photographs,
      `tests/audiences.test.mjs` new); `npm run check`.
- [x] After pictures, comparison of the other pages, report.

## Dependencies and Risks

- No new dependency, no lockfile change, no change to deployment.
- Binary files enter the repository (about 1.5 MB). They are static files in
  `public/`, served by Vercel as they are.
- Risk: text on a photograph is harder to read than text on a plain surface.
  Mitigation: a fixed dark shade under the words, the person always on the side
  away from the words, contrast measured on the built page.
- Risk: a later photograph swap breaks the layout. Mitigation: the test checks
  that every story's files exist; the spec lists the crop each file needs.

## Rollback

One commit carries the change. `git revert <commit>` restores the drawn
windows, their test and the previous section order, and removes
`public/people/`. Nothing outside the repository changes: no dependency, no
environment variable, no Vercel setting.
