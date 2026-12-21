import "server-only";
import { createHash, createHmac } from "node:crypto";
import { headers } from "next/headers";
import { verifySolution, type Payload } from "altcha-lib";
import { deriveKey } from "altcha-lib/algorithms/pbkdf2";
import { createPrivilegedClient } from "@/lib/auth/privileged";
import { cmsFetch, usingStrapi } from "@/lib/cms/client";

export function getCaptchaSecrets() {
  const secret = process.env.NNK_ANTIBOT_SECRET;
  if (!secret || secret.length < 32) throw new Error("Form protection unavailable");
  return { hmacSignatureSecret: secret, hmacKeySignatureSecret: createHmac("sha256", secret).update("nnk-captcha-key").digest("hex") };
}

export async function allowFormAttempt(bucket: string, limit: number, seconds: number, identity = "") {
  const requestHeaders = await headers();
  const ip = requestHeaders.get("x-vercel-forwarded-for")?.split(",")[0].trim() || requestHeaders.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const { hmacSignatureSecret } = getCaptchaSecrets();
  const fingerprint = createHmac("sha256", hmacSignatureSecret).update(`${ip}|${identity}`).digest("hex");
  if (usingStrapi()) return (await cmsFetch<{ allowed: boolean }>("private/attempt", { bucket, fingerprint, limit, seconds })).allowed;
  const { data, error } = await createPrivilegedClient().rpc("consume_form_attempt", { p_bucket: bucket, p_fingerprint: fingerprint, p_limit: limit, p_seconds: seconds });
  if (error) throw new Error("Form protection unavailable");
  return data === true;
}

export async function verifyCaptcha(value: unknown, purpose: string) {
  if (typeof value !== "string" || value.length < 20 || value.length > 6000) return false;
  try {
    const payload = JSON.parse(Buffer.from(value, "base64").toString("utf8")) as Payload;
    const parameters = payload.challenge?.parameters;
    if (parameters?.algorithm !== "PBKDF2/SHA-256" || parameters.cost !== 1000 || parameters.keyLength !== 32 || parameters.data?.purpose !== purpose || !parameters.keySignature || !parameters.expiresAt) return false;
    const result = await verifySolution({ challenge: payload.challenge, solution: payload.solution, deriveKey, ...getCaptchaSecrets() });
    if (!result.verified) return false;
    if (usingStrapi()) return (await cmsFetch<{ allowed: boolean }>("private/captcha", { hash: createHash("sha256").update(payload.challenge.signature!).digest("hex"), expires: new Date(parameters.expiresAt * 1000).toISOString() })).allowed;
    const { data, error } = await createPrivilegedClient().rpc("redeem_captcha", { p_hash: createHash("sha256").update(payload.challenge.signature!).digest("hex"), p_expires: new Date(parameters.expiresAt * 1000).toISOString() });
    return !error && data === true;
  } catch { return false; }
}
