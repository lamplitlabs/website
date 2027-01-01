// Cookie-consent persistence (no React, so it can be unit-tested directly).
// The key is branded for Lamplit Labs; the legacy key is read once so a visitor
// who already accepted or declined before the rename keeps that choice.
export const CONSENT_KEY = "lamplit-cookie-consent";
export const LEGACY_CONSENT_KEY = "bib-cookie-consent";

export type ConsentValue = "accepted" | "declined" | null;

function parse(value: string | null): ConsentValue {
  return value === "accepted" || value === "declined" ? value : null;
}

// Some browsers (Safari private mode, cookies disabled, storage quota
// exceeded) throw on getItem/setItem/removeItem instead of failing quietly.
// A thrown error here must not crash the banner or the rest of the page, so
// every storage call is guarded; a failure is treated as "no stored choice".
export function readConsent(storage: Storage): ConsentValue {
  let current: ConsentValue = null;
  try {
    current = parse(storage.getItem(CONSENT_KEY));
  } catch {
    return null;
  }
  if (current) return current;

  let legacy: ConsentValue = null;
  try {
    legacy = parse(storage.getItem(LEGACY_CONSENT_KEY));
  } catch {
    return null;
  }
  if (legacy) {
    // One-time migration: copy forward and drop the old key.
    try {
      storage.setItem(CONSENT_KEY, legacy);
      storage.removeItem(LEGACY_CONSENT_KEY);
    } catch {
      // Migration is best-effort; the legacy value still applies this visit.
    }
  }
  return legacy;
}

// Returns true when the choice was persisted, false when storage refused the
// write so the caller can tell the visitor the banner may reappear.
export function writeConsent(storage: Storage, value: "accepted" | "declined"): boolean {
  try {
    storage.setItem(CONSENT_KEY, value);
  } catch {
    // Storage is unavailable (e.g. private mode); the choice still applies
    // for this page view even though it will not persist.
    return false;
  }
  try {
    storage.removeItem(LEGACY_CONSENT_KEY);
  } catch {
    // The new key was written; failing to drop the legacy key is harmless.
  }
  return true;
}

// Forget the stored choice so the banner asks again. Used by the footer's
// "Cookie settings" control so a visitor can change their mind on the site
// itself instead of clearing site data in browser settings.
export function clearConsent(storage: Storage) {
  try {
    storage.removeItem(CONSENT_KEY);
    storage.removeItem(LEGACY_CONSENT_KEY);
  } catch {
    // Nothing to do if storage itself refuses the call.
  }
}

const refuse = (): never => {
  throw new Error("site storage is blocked");
};

// With site data blocked (e.g. Chrome's "block all cookies") reading the
// `localStorage` property itself throws, before any call the guards above can
// catch, and the whole page fell to the error screen. Hand them a storage that
// refuses every call instead, which they already treat as "no stored choice".
export function siteStorage(): Storage {
  try {
    return window.localStorage;
  } catch {
    return { getItem: refuse, setItem: refuse, removeItem: refuse } as unknown as Storage;
  }
}

// A choice made in another tab arrives as a `storage` event. Without it this
// tab keeps asking, and its answer would overwrite the one already given.
// A null key means the whole storage was cleared. Returns the unsubscribe.
export function onConsentChangeInOtherTab(target: EventTarget, onChange: () => void): () => void {
  function listen(event: Event) {
    const { key } = event as StorageEvent;
    if (key === null || key === CONSENT_KEY || key === LEGACY_CONSENT_KEY) onChange();
  }
  target.addEventListener("storage", listen);
  return () => target.removeEventListener("storage", listen);
}
