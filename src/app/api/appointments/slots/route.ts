import { z } from "zod";
import { createClient } from "@/utils/supabase/server";

export async function GET(request: Request) {
  const doctor = new URL(request.url).searchParams.get("doctor");
  if (!z.string().uuid().safeParse(doctor).success) return Response.json({ error: "Επιλέξτε ιατρό." }, { status: 400 });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Απαιτείται σύνδεση." }, { status: 401 });
  if (user.app_metadata.nnk_password_setup_required) return Response.json({ error: "Ολοκληρώστε την ενεργοποίηση." }, { status: 403 });
  const { data, error } = await supabase.rpc("available_appointment_slots", { p_doctor: doctor });
  if (error) return Response.json({ error: "Οι διαθέσιμες ώρες δεν φορτώθηκαν." }, { status: 503 });
  return Response.json({ slots: (data ?? []).map((row: { slot_at: string }) => row.slot_at) }, { headers: { "Cache-Control": "private, no-store" } });
}
