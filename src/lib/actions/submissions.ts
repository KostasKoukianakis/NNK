"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireAccount } from "@/lib/auth/session";
import { createClient } from "@/utils/supabase/server";
import type { ActionFeedback } from "./dashboard";

export async function updateSubmissionStatus(_state: ActionFeedback, form: FormData): Promise<ActionFeedback> {
  const account = await requireAccount(["admin"]);
  const parsed = z.object({ id: z.uuid(), status: z.enum(["new", "in_progress", "closed"]) }).safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "Μη έγκυρη ενέργεια." };
  const { data, error } = await (await createClient()).from("form_submissions").update({
    status: parsed.data.status, reviewed_at: new Date().toISOString(), reviewed_by: account.id,
  }).eq("id", parsed.data.id).select("id").single();
  if (error || !data) return { error: "Η αλλαγή δεν αποθηκεύτηκε. Δοκιμάστε ξανά." };
  ["/admin", "/admin/submissions", `/admin/submissions/${parsed.data.id}`].forEach(path => revalidatePath(path));
  return { success: "Η κατάσταση ενημερώθηκε." };
}
