# Work Plan: People-first homepage

**Date:** 2026-12-07  
**Goal:** The homepage shows the people the products serve and reads as a serious company's site  
**Owner:** Hub session `chat-20261207T050324-fc31e2` for the owner  
**Decision:** [`docs/decisions/2026-12-07-people-first-homepage.md`](../decisions/2026-12-07-people-first-homepage.md)  
**Spec:** [`docs/features/homepage-lamplit-windows-hero.md`](../features/homepage-lamplit-windows-hero.md)

## Objective

Replace the hero's globe with an animated scene of people at lamplit windows,
each tied to a catalogue product, and remove the template effects from the rest
of the homepage, without changing content order, destinations, dependencies or
any guarded sentence.

## Success Criteria

- [x] `npm run check` passes (lint, typecheck, build, tests).
- [x] New guard `tests/hero-stories.test.mjs` passes.
- [x] Before and after pictures of the homepage at 1440 x 900 and 390 x 844, in
      light and dark, with a clean browser console and no sideways scroll.
- [x] The before/after report (`hive report`) names nothing.

## Tasks

### Phase 1: Record

- [x] Before pictures from an untouched build of `b8eb55e`.
- [x] Decision, feature spec and this plan.

### Phase 2: Hero

- [x] `lib/hero-stories.ts` - six stories, each with a product slug.
- [x] `components/home/hero-windows.tsx` - the drawing.
- [x] `components/home/hero-stories.tsx` and its stylesheet - rotation, pause,
      tab list, caption.
- [x] `components/home/hero-section.tsx` - copy, actions, facts row.
- [x] Delete `components/hero-globe.tsx`, `components/home/hero-scene.module.css`
      and `components/social-bar.tsx` (its only user was the old hero).

### Phase 3: Page chrome

- [x] `components/home/section-heading.tsx`, used by every section.
- [x] Header as a full-width bar; the line under the current link sits under
      the link (it used to run past its right edge).
- [x] Our story, Who we are and Contact laid out without boxes.
- [x] Delete `components/lamplit-illustration.tsx`; point the retirement
      checklist in `docs/memory/` at the new hero files.
- [x] `app/globals.css` - no glow on accent text, no grain, no shimmer, two
      unused keyframes removed.

### Phase 4: Verify

- [x] `tests/hero-stories.test.mjs`.
- [x] `npm run check` - 172 tests pass, none skipped (as of 2026-12-07).
- [x] After pictures, read every one, fix what is off.
- [x] Report; `hive land` opens the pull request from this branch.

## Verification Steps

1. `npm run check`
2. Serve `out/` and take the pictures named above.
3. `hive report`

## Rollback Plan (REQUIRED)

**Baseline:** `main` at `b8eb55e`. Files touched: `app/globals.css`,
`app/page.tsx`, `components/home/*`, `lib/hero-stories.ts` (new),
`tests/hero-stories.test.mjs` (new), four deleted files
(`components/hero-globe.tsx`, `components/home/hero-scene.module.css`,
`components/lamplit-illustration.tsx`, `components/social-bar.tsx`), the three
documents of this change, and a dated note in two older documents.

**Trigger:** a failed `npm run check` on main after the merge, a layout break on
a device the pictures did not cover, or the owner preferring the previous hero.

**Reversal Steps:**
1. `git revert <merge commit of the pull request>` - one commit restores the
   previous homepage, the globe and the old drawing.
2. Verify baseline restored: `npm run check`, then open `/` and confirm the
   globe hero.

**Recovery Checks:**
- `npm run check` passes.
- `out/index.html` contains "Explore products" and the globe markup.

No dependency, lockfile, environment variable, analytics setting or Vercel
setting changes, so nothing outside the repository needs reverting.
