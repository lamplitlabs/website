/**
 * Google Analytics cannot be unloaded once its script has run, so taking
 * consent back needs two things: Google's documented `ga-disable-<id>` window
 * flag, which stops every further request and cookie write, and expiring the
 * cookies it already set.
 */

/**
 * Apply the current consent to Google Analytics. `write` receives each
 * `document.cookie` assignment that expires a cookie.
 *
 * Cookies are only removed when this property's own cookie is present, so a
 * visitor who never accepted here keeps a `_ga` set by another subdomain.
 */
export function applyGaConsent(
  gaId: string,
  allowed: boolean,
  win: object,
  doc: { cookie: string },
  hostname: string,
  write: (cookie: string) => void = (cookie) => {
    doc.cookie = cookie;
  },
) {
  (win as Record<string, unknown>)[`ga-disable-${gaId}`] = !allowed;
  if (allowed) return;

  const own = `_ga_${gaId.replace(/^G-/, "")}`;
  // A sandboxed document throws on the read itself. It can hold no cookies, so
  // there is nothing to expire.
  let cookies: string;
  try {
    cookies = doc.cookie;
  } catch {
    return;
  }
  const names = cookies.split(";").map((part) => part.split("=")[0].trim());
  if (!names.includes(own)) return;

  // GA sets its cookies on the highest domain it can, and a cookie is only
  // expired by naming that same domain, so try the host and every parent.
  const labels = hostname.split(".");
  const domains = ["", ...labels.slice(0, -1).map((_, i) => `; domain=.${labels.slice(i).join(".")}`)];
  for (const name of [own, "_ga"]) {
    for (const domain of domains) {
      write(`${name}=; Max-Age=0; path=/${domain}`);
    }
  }
}
