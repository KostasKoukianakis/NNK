import { NextResponse } from "next/server";
import { z } from "zod";
import { saveSubmission } from "@/lib/submissions";
import { CONTACT_PURPOSES } from "@/lib/content/contact-purposes";
import { allowFormAttempt, verifyCaptcha } from "@/lib/security/form-guard";

const shortText = (max: number) => z.string().trim().min(1).max(max);
const schema = z.object({
  submissionId: z.uuid(),
  firstName: shortText(100),
  lastName: shortText(100),
  email: z.email().max(254),
  phone: shortText(40),
  organization: shortText(160),
  message: shortText(900),
  purposes: z.array(z.enum(CONTACT_PURPOSES.map(p => p.id))).min(1).max(CONTACT_PURPOSES.length),
  website: z.string().max(0).optional(),
  altcha: z.string().min(20).max(6000),
});

const failure = (code: string, status: number) => NextResponse.json({ error: code }, { status });

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return failure("invalid_request", 403);
  if (!request.headers.get("content-type")?.includes("application/json")) return failure("invalid_request", 415);

  let json: unknown;
  try {
    const reader = request.body?.getReader();
    if (!reader) return failure("invalid_request", 400);
    let body = "";
    let bytes = 0;
    const decoder = new TextDecoder();
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 16_384) {
        await reader.cancel();
        return failure("invalid_request", 413);
      }
      body += decoder.decode(value, { stream: true });
    }
    json = JSON.parse(body + decoder.decode());
  } catch {
    return failure("invalid_request", 400);
  }

  const parsed = schema.safeParse(json);
  if (!parsed.success) return failure("invalid_fields", 400);
  try {
    if (!await allowFormAttempt("contact", 3, 600)) return failure("rate_limited", 429);
    if (!await verifyCaptcha(parsed.data.altcha, "contact")) return failure("invalid_captcha", 400);
  } catch { return failure("protection_unavailable", 503); }
  const data = parsed.data;
  const purposes = CONTACT_PURPOSES.filter(p => data.purposes.includes(p.id)).map(p => p.label).join(", ");
  try {
    const id = await saveSubmission(data.submissionId, "contact", [
      { name: "purposes", label: "Σκοπός επικοινωνίας", value: purposes },
      { name: "firstName", label: "Όνομα", value: data.firstName },
      { name: "lastName", label: "Επίθετο", value: data.lastName },
      { name: "email", label: "Email", value: data.email },
      { name: "phone", label: "Τηλέφωνο", value: data.phone },
      { name: "organization", label: "Οργανισμός", value: data.organization },
      { name: "message", label: "Μήνυμα", value: data.message },
    ]);
    return NextResponse.json({ ok: true, id });
  } catch {
    return failure("storage_unavailable", 503);
  }
}
