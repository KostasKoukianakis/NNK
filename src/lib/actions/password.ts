"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient as createAuthClient } from "@supabase/supabase-js";
import { createClient } from "@/utils/supabase/server";
import { createPrivilegedClient } from "@/lib/auth/privileged";
import { requireAccount, safeDestination } from "@/lib/auth/session";
import { getSupabasePublishableKey, getSupabaseUrl } from "@/lib/utils";

export type PasswordFeedback = { error?: string; success?: string } | null;
const passwordFields = z.object({ password: z.string().min(12).max(128), confirm: z.string() }).refine(v => v.password === v.confirm);

export async function setInitialPassword(_state: PasswordFeedback, form: FormData): Promise<PasswordFeedback> {
  const account = await requireAccount(["patient", "doctor", "admin"], { allowSetup: true });
  if (!account.needsPasswordSetup) redirect(safeDestination(null, account.role));
  const parsed = passwordFields.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "Χρησιμοποιήστε τουλάχιστον 12 χαρακτήρες και πληκτρολογήστε τον ίδιο κωδικό και στα δύο πεδία." };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: "Ο κωδικός δεν αποθηκεύτηκε. Δοκιμάστε έναν διαφορετικό, ισχυρό κωδικό." };
  const privileged = createPrivilegedClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.id !== account.id) return { error: "Η συνεδρία έληξε. Ζητήστε νέο σύνδεσμο από τη γραμματεία." };
  const { error: metadataError } = await privileged.auth.admin.updateUserById(account.id, { app_metadata: { ...user.app_metadata, nnk_password_setup_required: false } });
  if (metadataError) return { error: "Η ενεργοποίηση δεν ολοκληρώθηκε. Επικοινωνήστε με τη γραμματεία." };
  await privileged.from("access_requests").update({ activated_at: new Date().toISOString() }).eq("user_id", account.id);
  await supabase.auth.refreshSession();
  redirect(safeDestination("/portal/book", account.role));
}

export async function changePassword(_state: PasswordFeedback, form: FormData): Promise<PasswordFeedback> {
  const account = await requireAccount();
  const parsed = passwordFields.safeParse(Object.fromEntries(form));
  const current = String(form.get("current_password") || "");
  if (!parsed.success || current.length < 8 || current === parsed.data.password) return { error: "Ελέγξτε τον τρέχοντα κωδικό και επιλέξτε νέο κωδικό τουλάχιστον 12 χαρακτήρων." };
  const isolated = createAuthClient(getSupabaseUrl(), getSupabasePublishableKey(), { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error: checkError } = await isolated.auth.signInWithPassword({ email: account.email, password: current });
  if (checkError || data.user?.id !== account.id) return { error: "Ο τρέχων κωδικός δεν επαληθεύτηκε." };
  await isolated.auth.signOut();
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: "Ο κωδικός δεν ενημερώθηκε. Δοκιμάστε ξανά." };
  await supabase.auth.signOut({ scope: "others" });
  return { success: "Ο κωδικός σας ενημερώθηκε. Οι υπόλοιπες συνεδρίες αποσυνδέθηκαν." };
}
