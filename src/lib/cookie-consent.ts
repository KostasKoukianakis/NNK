export const CONSENT_COOKIE = "nnk-cookie-consent";
export const CONSENT_VERSION = 1;
export const CONSENT_MAX_AGE = 60 * 60 * 24 * 396;

export type CookieConsent = {
  version: typeof CONSENT_VERSION;
  preferences: boolean;
};

export function parseConsent(value?: string): CookieConsent | null {
  if (!value) return null;
  try {
    const consent = JSON.parse(value) as Partial<CookieConsent>;
    return consent?.version === CONSENT_VERSION && typeof consent.preferences === "boolean"
      ? { version: CONSENT_VERSION, preferences: consent.preferences }
      : null;
  } catch {
    return null;
  }
}
