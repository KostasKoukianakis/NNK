import { z } from "zod";
import { createClient } from "@/utils/supabase/server";
import { getResultsBucket } from "@/lib/utils";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) return new Response("Δεν βρέθηκε", { status: 404 });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new Response("Απαιτείται σύνδεση", { status: 401 });
  if (user.app_metadata.nnk_password_setup_required) return new Response("Ολοκληρώστε την ενεργοποίηση", { status: 403 });
  // The metadata and the signed URL both use the caller's RLS-scoped session.
  const { data, error } = await supabase.from("test_results").select("storage_path,patient_id").eq("id", id).maybeSingle();
  if (error || !data || !data.storage_path.startsWith(`${data.patient_id}/`)) return new Response("Δεν βρέθηκε", { status: 404 });
  const { data: signed, error: signError } = await supabase.storage.from(getResultsBucket()).createSignedUrl(data.storage_path, 60);
  if (signError || !signed) return new Response("Το αρχείο δεν είναι διαθέσιμο", { status: 404 });
  return new Response(null, { status: 303, headers: { Location: signed.signedUrl, "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" } });
}
