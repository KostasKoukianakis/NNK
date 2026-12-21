import { randomInt } from "node:crypto";
import { createChallenge } from "altcha-lib";
import { deriveKey } from "altcha-lib/algorithms/pbkdf2";
import { allowFormAttempt, getCaptchaSecrets } from "@/lib/security/form-guard";

export async function GET(request: Request) {
  const purpose = new URL(request.url).searchParams.get("purpose");
  if (!purpose || !["login", "access", "contact", "feedback"].includes(purpose)) return Response.json({ error: "invalid_request" }, { status: 400 });
  try {
    if (!await allowFormAttempt("challenge", 60, 600)) return Response.json({ error: "rate_limited" }, { status: 429 });
    const challenge = await createChallenge({ algorithm: "PBKDF2/SHA-256", cost: 1000, counter: randomInt(800, 1600), deriveKey, expiresAt: new Date(Date.now() + 10 * 60_000), data: { purpose }, ...getCaptchaSecrets() });
    return Response.json(challenge, { headers: { "Cache-Control": "no-store" } });
  } catch { return Response.json({ error: "unavailable" }, { status: 503 }); }
}
