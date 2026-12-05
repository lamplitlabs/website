# Memory: Finished experiments stranded by the 2026-12-04 history squash

**Date:** 2026-12-05  
**Type:** Lesson  
**Scope:** Self-improvement loop (RSI lead sittings), experiment lane, default branch  
**Resolution:** word-family change carried over in sitting 46; the main/origin divergence waits for the owner.

## Summary

`main` was squashed again on 2026-12-04 (`ae7e112`, tree `5f30a88`, the same tree as the merged PR #58
head `82b74e4`). On 2026-12-05 at 09:16 the owner squashed `origin/main` once more (`b8eb55e`, tree
`63b46e9`), so local `main` and `origin/main` share no commit. The daemon asked the owner which to keep
(post `20261205T081721Z-daemon`).

Two experiments finished on 2026-12-04 and were never measured or landed:

- `job-20261204T215614Z-dbdaf2` (`c455fc6`, `evolve/20261203T013244Z-vesper-162-2`) tags Hive
  "Coding Assistant". Its tree equals `origin/main`'s (`63b46e9`), so the owner's squash already holds it.
  Its landing measure failed on "clone has a remote or tag" (the PULSE isolation race).
- `job-20261204T221333Z-8f343c` (`acf15a8`, `evolve/20261203T110641Z-lamplitlabs-lead-rsi-2`) adds the
  word family to search ("automate" suggests "automation"). It holds experiment planning in
  "finalizing" and has no land event. Sitting 46 carried it over with `git cherry-pick -n` and a test.

## Details

Measured in sitting 46 with every enabled behaviour scorer from `evolution_fixtures`, run on `ae7e112` and
on the carried tree: `behaviour-search-word-family` rose from 17 to 100, and the other 17 behaviour
scorers stayed the same. `npm run check` passed with 165 of 165 tests, plus the new word-family test. That
test fails on `ae7e112`.

Check each sitting:

1. `git -C <checkout> rev-parse main^{tree} origin/main^{tree}`. If the trees differ after a squash, a
   kept change may sit on only one side.
2. For each `done` experiment job of the last two days, compare the branch head's tree, or its diff,
   with `main`.

## Related Patterns

- `2026-12-04-evolve-lane-starvation.md`
