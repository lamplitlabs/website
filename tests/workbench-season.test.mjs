import { after, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const source = readFileSync(new URL("../lib/workbench-season.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { workbenchSeason, millisecondsToMidnight } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);

// Exercise local dates distinct from UTC and both clock changes, even on UTC hosts.
const originalTZ = process.env.TZ;
process.env.TZ = "Europe/Berlin";
after(() => {
  if (originalTZ === undefined) delete process.env.TZ;
  else process.env.TZ = originalTZ;
});

for (const [season, firstDay, firstOrdinaryDay] of [
  ["valentine", "2026-02-14", "2026-02-15"],
  ["halloween", "2026-10-25", "2026-11-01"],
  ["christmas", "2026-12-01", "2026-12-27"],
  ["new-year", "2026-12-31", "2027-01-04"],
]) {
  test(`${season} starts and ends at local midnight`, () => {
    const start = new Date(`${firstDay}T00:00:00`);
    const end = new Date(`${firstOrdinaryDay}T00:00:00`);
    assert.equal(workbenchSeason(new Date(start.getTime() - 1)), "ordinary");
    assert.equal(workbenchSeason(start), season);
    assert.equal(workbenchSeason(new Date(end.getTime() - 1)), season);
    assert.equal(workbenchSeason(end), "ordinary");
  });
}

test("the last millisecond of December rolls into January without changing the scene or input", () => {
  const now = new Date("2026-12-31T23:59:59.999");
  const timestamp = now.getTime();
  const delay = millisecondsToMidnight(now);
  assert.equal(now.getTime(), timestamp);
  assert.equal(delay, 1);
  assert.equal(workbenchSeason(now), "new-year");
  assert.equal(workbenchSeason(new Date(timestamp + delay)), "new-year");
});

test("at midnight the timer waits for the next midnight, including DST changes", () => {
  const hour = 60 * 60 * 1000;
  assert.equal(millisecondsToMidnight(new Date("2026-03-29T00:00:00")), 23 * hour);
  assert.equal(millisecondsToMidnight(new Date("2026-10-25T00:00:00")), 25 * hour);
  assert.equal(millisecondsToMidnight(new Date("2026-12-01T00:00:00")), 24 * hour);
});
