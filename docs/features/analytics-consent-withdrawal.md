# Withdrawing analytics consent

The privacy page says that with Decline, or no answer, Google Analytics sets no
cookie and is not used. That also holds for a visitor who accepted first and then
changed the choice through **Cookie settings**, without reloading the page.

- As soon as the choice is not "accepted", `ga-disable-<id>` stops all further
  requests. A change made in another tab counts too.
- The cookie banner follows the other tab as well: it closes once a choice is
  made there and reopens after a reset there, without taking focus.
- If this property's `_ga_<id>` cookie exists, it and `_ga` are expired.
- Accepting again turns Google Analytics back on.

Code: `lib/ga-opt-out.ts`, `components/google-analytics.tsx`.
