"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAccount } from "@/lib/auth/session";
import { createPrivilegedClient, getSiteOrigin } from "@/lib/auth/privileged";
import { allowFormAttempt, verifyCaptcha } from "@/lib/security/form-guard";
import { getSupabaseSchema } from "@/lib/utils";

export type AccessFeedback = { error?: string; success?: string; activationUrl?: string } | null;
const fields = z.object({ full_name: z.string().trim().min(3).max(150), email: z.email().max(254).transform(v => v.toLowerCase()), phone: z.string().trim().regex(/^[+\d\s()-]{7,40}$/) });
const demo = () => process.env.NNK_DEMO_MODE === "true";
const validDemoEmail = (email: string) => !demo() || email.endsWith("@example.invalid");

export async function requestAccess(_state: AccessFeedback, form: FormData): Promise<AccessFeedback> {
  const parsed = fields.safeParse(Object.fromEntries(form));
  if (!parsed.success || form.get("website") || form.get("consent") !== "on") return { error: "Ελέγξτε τα στοιχεία και την ενημέρωση απορρήτου." };
  if (!validDemoEmail(parsed.data.email)) return { error: "Στην επίδειξη χρησιμοποιήστε εικονικό email με κατάληξη @example.invalid." };
  try {
    if (!await allowFormAttempt("access", 3, 3600)) return { error: "Έγιναν πολλές προσπάθειες. Δοκιμάστε ξανά αργότερα ή καλέστε τη γραμματεία." };
    if (!await verifyCaptcha(form.get("altcha"), "access")) return { error: "Ολοκληρώστε ξανά τον έλεγχο ασφαλείας." };
    const { error } = await createPrivilegedClient().from("access_requests").insert(parsed.data);
    if (error && error.code !== "23505") return { error: "Το αίτημα δεν αποθηκεύτηκε. Καλέστε τη γραμματεία." };
    revalidatePath("/admin/users");
    return { success: "Το αίτημά σας παραλήφθηκε από τη γραμματεία. Θα επικοινωνήσει μαζί σας για έλεγχο στοιχείων και δικαιώματος πρόσβασης. Δεν έχει κλειστεί ακόμη ραντεβού." };
  } catch { return { error: "Η υπηρεσία δεν είναι διαθέσιμη. Επικοινωνήστε τηλεφωνικά με τη γραμματεία." }; }
}

async function sendActivation(requestId: string, userId: string, name: string, email: string): Promise<AccessFeedback> {
  const privileged = createPrivilegedClient();
  const { data: identity } = await privileged.auth.admin.getUserById(userId);
  if (!identity.user || identity.user.app_metadata.nnk_app !== (getSupabaseSchema() === "nnk_demo" ? "nnk_demo" : "nnk") || identity.user.app_metadata.role !== "patient" || !identity.user.app_metadata.nnk_password_setup_required) return { error: "Ο λογαριασμός δεν χρειάζεται ενεργοποίηση ή δεν ανήκει στην εφαρμογή." };
  const { data, error } = await privileged.auth.admin.generateLink({ type: "recovery", email });
  if (error || !data.properties?.hashed_token) return { error: "Η πρόσβαση δημιουργήθηκε, αλλά ο σύνδεσμος δεν εκδόθηκε. Δοκιμάστε «Αποστολή συνδέσμου» από το αίτημα." };
  const url = new URL("/auth/confirm", getSiteOrigin());
  url.searchParams.set("token_hash", data.properties.hashed_token);
  url.searchParams.set("type", "recovery");
  const key = process.env.RESEND_API_KEY;
  const sender = process.env.ACCOUNT_EMAIL_FROM || process.env.CONTACT_EMAIL_FROM;
  if (!key || !sender) return { success: "Η πρόσβαση εγκρίθηκε. Δεν στάλθηκε email: αναμένεται η υπηρεσία αποστολής του νοσοκομείου.", ...(demo() ? { activationUrl: url.href } : {}) };
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: sender, to: [email], subject: "ΝΝΚ | Ενεργοποίηση λογαριασμού ασθενούς", text: `Γεια σας ${name},\n\nΗ γραμματεία του Ναυτικού Νοσοκομείου Κρήτης ενέκρινε την ηλεκτρονική πρόσβασή σας. Ορίστε τον προσωπικό σας κωδικό από τον σύνδεσμο:\n\n${url.href}\n\nΟ σύνδεσμος είναι προσωπικός, μιας χρήσης και λήγει σύμφωνα με τη ρύθμιση ασφαλείας της υπηρεσίας ταυτοποίησης. Αν έχει λήξει, ζητήστε νέο από τη γραμματεία. Μετά την ενεργοποίηση μπορείτε να υποβάλετε αίτημα ραντεβού από τον ιστότοπο του ΝΝΚ.\n\nΗ γραμματεία δεν χρειάζεται να γνωρίζει τον κωδικό σας.` }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return { error: "Η πρόσβαση δημιουργήθηκε, αλλά το email δεν στάλθηκε. Δοκιμάστε ξανά από το αίτημα." };
    const receipt = await response.json();
    if (!receipt.id) return { error: "Η υπηρεσία δεν επιβεβαίωσε την αποστολή του email. Δοκιμάστε ξανά." };
    const { error: saveError } = await privileged.from("access_requests").update({ email_sent_at: new Date().toISOString() }).eq("id", requestId);
    return saveError ? { error: "Το email στάλθηκε, αλλά η καταγραφή του δεν ενημερώθηκε. Ανανεώστε τη σελίδα." } : { success: "Η υπηρεσία email παρέλαβε την πρόσκληση ενεργοποίησης." };
  } catch { return { error: "Η πρόσβαση δημιουργήθηκε, αλλά η αποστολή email απέτυχε. Δοκιμάστε ξανά από το αίτημα." }; }
}

export async function approveAccess(_state: AccessFeedback, form: FormData): Promise<AccessFeedback> {
  const admin = await requireAccount(["admin"]);
  if (form.get("verified") !== "on") return { error: "Επιβεβαιώστε ότι ολοκληρώσατε τον έλεγχο ταυτοποίησης και δικαιούχου." };
  const privileged = createPrivilegedClient();
  let requestId = String(form.get("request_id") || "");
  if (!requestId) {
    const parsed = fields.safeParse(Object.fromEntries(form));
    if (!parsed.success || !validDemoEmail(parsed.data.email)) return { error: "Ελέγξτε τα στοιχεία. Στην επίδειξη χρησιμοποιήστε @example.invalid." };
    const { data, error } = await privileged.from("access_requests").insert(parsed.data).select("id").single();
    if (error || !data) return { error: "Υπάρχει ήδη αίτημα με αυτό το email ή τα στοιχεία δεν αποθηκεύτηκαν." };
    requestId = data.id;
  }
  if (!z.uuid().safeParse(requestId).success) return { error: "Μη έγκυρο αίτημα." };
  const { data: request, error: claimError } = await privileged.rpc("claim_patient_access", { p_request: requestId, p_reviewer: admin.id }).returns<{ id: string; full_name: string; email: string; phone: string }[]>().maybeSingle();
  if (claimError || !request) return { error: "Το αίτημα έχει ήδη εξεταστεί. Ανανεώστε τη σελίδα." };
  try {
    const resumed = await privileged.rpc("finalize_patient_access", { p_request: requestId });
    if (resumed.error) throw resumed.error;
    let userId = resumed.data as string | null;
    if (!userId) {
      const { data: created, error } = await privileged.auth.admin.createUser({ email: request.email, password: randomBytes(32).toString("base64url"), email_confirm: true, user_metadata: { full_name: request.full_name }, app_metadata: { nnk_app: getSupabaseSchema() === "nnk_demo" ? "nnk_demo" : "nnk", role: "patient", nnk_password_setup_required: true, nnk_access_request_id: requestId } });
      if (error || !created.user) {
        // A timeout can hide a successful Auth creation; recover by the trusted request tag.
        const recovered = await privileged.rpc("finalize_patient_access", { p_request: requestId });
        if (recovered.error) throw recovered.error;
        if (!recovered.data) {
          await privileged.from("access_requests").update({ status: "pending" }).eq("id", requestId).eq("status", "processing");
          return { error: "Ο λογαριασμός δεν δημιουργήθηκε. Ελέγξτε αν το email χρησιμοποιείται ήδη. Κανένας υπάρχων λογαριασμός δεν τροποποιήθηκε." };
        }
        userId = recovered.data;
      } else {
        const finalized = await privileged.rpc("finalize_patient_access", { p_request: requestId });
        if (finalized.error || !finalized.data) throw finalized.error || new Error("Account projection missing");
        userId = finalized.data;
      }
    }
    const result = await sendActivation(requestId, userId!, request.full_name, request.email);
    revalidatePath("/admin/users");
    return result;
  } catch {
    revalidatePath("/admin/users");
    return { error: "Η έκδοση διακόπηκε. Ανανεώστε σε δύο λεπτά και επαναλάβετε την έγκριση από το ίδιο αίτημα." };
  }
}

export async function resendActivation(_state: AccessFeedback, form: FormData): Promise<AccessFeedback> {
  await requireAccount(["admin"]);
  const id = z.uuid().safeParse(form.get("request_id"));
  if (!id.success) return { error: "Μη έγκυρο αίτημα." };
  const { data } = await createPrivilegedClient().from("access_requests").select("*").eq("id", id.data).eq("status", "approved").is("activated_at", null).single();
  if (!data?.user_id) return { error: "Δεν υπάρχει πρόσβαση που να χρειάζεται ενεργοποίηση." };
  const result = await sendActivation(data.id, data.user_id, data.full_name, data.email);
  revalidatePath("/admin/users");
  return result;
}

export async function rejectAccess(_state: AccessFeedback, form: FormData): Promise<AccessFeedback> {
  const admin = await requireAccount(["admin"]);
  const id = z.uuid().safeParse(form.get("request_id"));
  if (!id.success) return { error: "Μη έγκυρο αίτημα." };
  const { data, error } = await createPrivilegedClient().from("access_requests").update({ status: "rejected", reviewed_by: admin.id, reviewed_at: new Date().toISOString() }).eq("id", id.data).eq("status", "pending").select("id");
  revalidatePath("/admin/users");
  return error || !data?.length ? { error: "Το αίτημα δεν ενημερώθηκε." } : { success: "Το αίτημα σημειώθηκε ως μη εγκεκριμένο. Ενημερώστε τον ενδιαφερόμενο μέσω γραμματείας." };
}
