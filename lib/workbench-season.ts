export type Season = "ordinary" | "christmas" | "new-year" | "valentine" | "halloween";

export function workbenchSeason(date: Date): Season {
  const month = date.getMonth() + 1;
  const day = date.getDate();

  if (month === 12 && day <= 26) return "christmas";
  if ((month === 12 && day === 31) || (month === 1 && day <= 3)) return "new-year";
  if (month === 2 && day === 14) return "valentine";
  if (month === 10 && day >= 25) return "halloween";
  return "ordinary";
}

export function millisecondsToMidnight(date: Date): number {
  // Advance to the next local midnight, even on a 23- or 25-hour day.
  const midnight = new Date(date);
  return midnight.setHours(24, 0, 0, 0) - date.getTime();
}
