import { FEEDBACK_FORMS, type FeedbackFormDef } from "@/lib/content/feedback-forms";
import { feedbackEnvelope, validateFeedback } from "@/lib/validations/feedback";
import { allowFormAttempt, verifyCaptcha } from "@/lib/security/form-guard";
import { readJsonBody } from "@/lib/security/json-body";
import { saveSubmission } from "@/lib/submissions";

const failure = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return failure("invalid_request", 403);
  let body: unknown;
  try { body = await readJsonBody(request); }
  catch (error) { return failure("invalid_request", error instanceof Error && error.message === "body_limit" ? 413 : 400); }
  const parsed = feedbackEnvelope.safeParse(body);
  if (!parsed.success) return failure("invalid_fields", 400);
  const form: FeedbackFormDef | undefined = Object.values(FEEDBACK_FORMS).find(f => f.id === parsed.data.formId);
  if (!form) return failure("invalid_fields", 400);
  const validated = validateFeedback(form, parsed.data.answers);
  if (!validated.answers) return Response.json({ error: "invalid_fields", field: validated.errorField }, { status: 400 });
  try {
    if (!await allowFormAttempt("feedback", 5, 600)) return failure("rate_limited", 429);
    if (!await verifyCaptcha(parsed.data.altcha, "feedback")) return failure("invalid_captcha", 400);
  } catch { return failure("protection_unavailable", 503); }
  try {
    const id = await saveSubmission(parsed.data.submissionId, form.id, validated.answers);
    return Response.json({ ok: true, id });
  } catch (error) {
    const conflict = error instanceof Error && error.message === "submission_conflict";
    return failure(conflict ? "submission_conflict" : "storage_unavailable", conflict ? 409 : 503);
  }
}
