import "server-only";
import { createHash } from "node:crypto";
import { createPrivilegedClient, getSiteOrigin } from "@/lib/auth/privileged";
import { HOSPITAL } from "@/lib/constants";
import type { SubmissionAnswer } from "@/lib/validations/feedback";
import { cmsFetch, usingStrapi } from "@/lib/cms/client";

export async function saveSubmission(id: string, formId: string, answers: SubmissionAnswer[]) {
  if (usingStrapi()) {
    await cmsFetch("private/submission", { id, formId, answers });
    return id;
  }
  const client = createPrivilegedClient();
  const payloadHash = createHash("sha256").update(JSON.stringify({ formId, answers })).digest("hex");
  const { data, error } = await client.from("form_submissions").upsert({
    id, form_id: formId, answers, payload_hash: payloadHash,
  }, { onConflict: "id", ignoreDuplicates: true }).select("id");
  if (error) throw new Error("storage_unavailable");
  if (!data?.length) {
    const { data: existing, error: lookupError } = await client.from("form_submissions").select("payload_hash").eq("id", id).single();
    if (lookupError || existing?.payload_hash !== payloadHash) throw new Error("submission_conflict");
  }

  // The inbox is the durable receipt; an email failure must never lose a submission.
  if (process.env.NNK_FORM_EMAIL_NOTIFICATIONS === "true" && process.env.RESEND_API_KEY && process.env.CONTACT_EMAIL_FROM) {
    const { data: claimed } = await client.rpc("claim_submission_notification", { p_id: id });
    if (claimed) {
      let sent = false;
      try {
        const response = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json", "Idempotency-Key": `submission-${id}` },
          body: JSON.stringify({ from: process.env.CONTACT_EMAIL_FROM, to: [HOSPITAL.email], subject: "ΝΝΚ | Νέα υποβολή φόρμας", text: `Υπάρχει νέα υποβολή στον χώρο διαχείρισης:\n${getSiteOrigin()}/admin/submissions/${id}\n\nΣυνδεθείτε με τον υπηρεσιακό λογαριασμό σας για να τη διαβάσετε.` }),
          signal: AbortSignal.timeout(8000),
        });
        sent = response.ok && typeof (await response.json()).id === "string";
      } catch { /* The saved submission remains available in the inbox. */ }
      await client.from("form_submissions").update({ notification_status: sent ? "sent" : "failed" }).eq("id", id).eq("notification_status", "sending");
    }
  }
  return id;
}
