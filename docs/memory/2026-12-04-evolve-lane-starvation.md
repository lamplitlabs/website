# Memory: Experiment planning frozen in "finalizing" by two finished experiments

**Date:** 2026-12-04  
**Type:** Lesson  
**Scope:** Self-improvement loop (RSI lead sittings), experiment lane  
**Resolution:** open. This depends on the owner (PR #55) and on Hive (lane order). Nothing in this repository causes it.

## Summary

From 2026-12-02 to 2026-12-04, `hive evolve status --project lamplitlabs` reported `Experiment planning:
finalizing - an experiment is in flight: job-20261202T112935Z-a8cdc6` for about 47 hours. During that time
no new experiment was planned, even though two cards with checks were eligible (`search/word-family`,
check 9, and the vesper-162 "coding assistant" card).

Hive counts a finished experiment that still holds a branch as "in flight". The default
`evolve.experiments_in_flight` is 2, and two such jobs held both slots:

- `job-20261201T182155Z-6a0048` (B-037, base-form typos) is kept and delivered as PR #55
  (`evolve/20261201T110348Z-lamplitlabs-lead-rsi-2`, ea0eea2). Its change is already on `main` as
  `6ce5a31`. The lane skips a job whose pull request is open, so this slot frees only when PR #55 is
  merged or closed.
- `job-20261202T112935Z-a8cdc6` (two-slip typos) finished at 2026-12-02T11:46Z and was never measured.
  Its change is on `main` as `6177092` (sitting 44). daemon.log has no `landing experiment ... (lamplitlabs)`
  line after 2026-12-02T09:55Z (log line 83428). Since then the lane has started about 80 measurements,
  all for amistio-template, azure-compliance and eszett. kp-and-fsp's two experiments, finished
  2026-12-03, were never picked either.

## Context

Hive's `next_experiment` (hive-runner `daemon_maintenance.rs`) walks the projects in slug order
(`board::project_rows`, `ORDER BY slug`) and returns the first eligible pending experiment. A project
whose slug sorts early and that always has an experiment past its retry wait (amistio-template)
therefore keeps the lane. Projects that sort after it (kp-and-fsp, lamplitlabs) are reached only
when every earlier project has nothing due. This is a Hive scheduling matter, not a lamplitlabs
defect.

## Details

Check each sitting, in about one minute:

- `hive evolve status --project lamplitlabs --json`: `planning.state` and `planning.job`.
- `sqlite3 -readonly ~/.hive/hive.sqlite "select id,finished_at,branch from jobs where project='lamplitlabs' and kind='experiment' and status='done' and branch!=''"`
  lists the jobs that hold slots.
- `grep -n '^landing experiment.*(lamplitlabs)' ~/.hive/logs/daemon.log | tail -1` shows the last time
  the lane served this project. Compare its line number with `grep -c '' ~/.hive/logs/daemon.log`.
- For a job with a pull request, `git merge-base --is-ancestor <sha> HEAD` (or a patch-id
  comparison) tells whether the work is already on `main`. If it is, the pull request can be closed.

Do not carry the same experiment over twice. Both slot-holding changes are already on `main`.

## Related Patterns

- [`2026-12-02-evolve-fixture-search-two-slip-typos.md`](2026-12-02-evolve-fixture-search-two-slip-typos.md):
  the a8cdc6 experiment and its carry-over.
- [`2026-12-03-evolve-fixture-search-word-family.md`](2026-12-03-evolve-fixture-search-word-family.md):
  the card waiting behind the frozen planner.
