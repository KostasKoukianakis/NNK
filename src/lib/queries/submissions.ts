import "server-only";
import { requireAccount } from "@/lib/auth/session";
import { createClient } from "@/utils/supabase/server";
import type { SubmissionAnswer, SubmissionStatus } from "@/lib/validations/feedback";

export type FormSubmission = {
  id: string; form_id: string; status: SubmissionStatus; created_at: string;
  reviewed_at: string | null; answers: SubmissionAnswer[];
};

export async function listSubmissions({ form, status, page = 1 }: { form?: string; status?: string; page?: number } = {}) {
  await requireAccount(["admin"]);
  const client = await createClient();
  let query = client.from("form_submissions").select("id,form_id,status,created_at", { count: "exact" }).order("created_at", { ascending: false }).order("id");
  if (form) query = query.eq("form_id", form);
  if (status) query = query.eq("status", status);
  const { data, error, count } = await query.range((page - 1) * 25, page * 25 - 1);
  if (error) throw new Error("Δεν ήταν δυνατή η φόρτωση των υποβολών.");
  return { rows: (data ?? []) as Pick<FormSubmission, "id" | "form_id" | "status" | "created_at">[], count: count ?? 0 };
}

export async function submissionCounts() {
  await requireAccount(["admin"]);
  const client = await createClient();
  const statuses = ["new", "in_progress", "closed"] as const;
  const counts = await Promise.all(statuses.map(async status => {
    const { count, error } = await client.from("form_submissions").select("id", { count: "exact", head: true }).eq("status", status);
    if (error) throw new Error("Δεν ήταν δυνατή η φόρτωση των υποβολών.");
    return count ?? 0;
  }));
  return Object.fromEntries(statuses.map((status, i) => [status, counts[i]])) as Record<SubmissionStatus, number>;
}
