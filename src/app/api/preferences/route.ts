import { NextRequest, NextResponse } from "next/server";
import { CONSENT_COOKIE, CONSENT_MAX_AGE, parseConsent } from "@/lib/cookie-consent";
import { LOCALE_COOKIE } from "@/lib/i18n/translate";

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  // NextURL normalizes loopback hosts to localhost, but browsers treat them as distinct origins.
  const host = request.headers.get("host") ?? request.nextUrl.host;
  const requestOrigin = `${request.nextUrl.protocol}//${host}`;
  if (origin && origin !== requestOrigin) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  let body: Record<string, unknown>;
  try {
    const input = await request.json();
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error();
    body = input;
  } catch {
    return NextResponse.json({ error: "Invalid preferences" }, { status: 400 });
  }
  const consent = body.consent === undefined ? null : parseConsent(JSON.stringify(body.consent));
  const locale = body.locale;
  if ((body.consent !== undefined && !consent) || (locale !== undefined && locale !== "el" && locale !== "en") || (!consent && !locale)) {
    return NextResponse.json({ error: "Invalid preferences" }, { status: 400 });
  }
  const response = NextResponse.json({ ok: true });
  const options = { path: "/", sameSite: "lax" as const, secure: request.nextUrl.protocol === "https:", httpOnly: true };
  if (consent) {
    response.cookies.set(CONSENT_COOKIE, JSON.stringify(consent), { ...options, maxAge: CONSENT_MAX_AGE });
  }
  const remembered = consent ?? parseConsent(request.cookies.get(CONSENT_COOKIE)?.value);
  const selectedLocale = locale ?? (consent ? request.cookies.get(LOCALE_COOKIE)?.value : undefined);
  if (selectedLocale === "el" || selectedLocale === "en") {
    response.cookies.set(LOCALE_COOKIE, selectedLocale, {
      ...options,
      ...(remembered?.preferences ? { maxAge: CONSENT_MAX_AGE } : {}),
    });
  }
  return response;
}
