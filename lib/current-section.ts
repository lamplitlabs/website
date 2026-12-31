/**
 * The homepage section the header marks: the lowest one on the page among those
 * inside the scroll band, or "" when none is, as at the top of the page. Page
 * order, not callback order, decides: an anchor jump leaves a few pixels of the
 * section above in the band. `sectionIds` is in page order.
 */
export function currentSection(sectionIds: string[], inBand: Set<string>): string {
  return [...sectionIds].reverse().find((id) => inBand.has(id)) ?? "";
}
