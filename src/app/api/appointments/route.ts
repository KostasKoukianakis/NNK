import { NextResponse } from "next/server";
import { bookingSchema } from "@/lib/validations/booking";
import { isSupabaseConfigured } from "@/lib/utils";
import { createClient } from "@/utils/supabase/server";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Η βάση δεν είναι συνδεδεμένη. Καλέστε 28210 82628." },
      { status: 503 },
    );
  }

  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return NextResponse.json({ error: "Μη επιτρεπτή προέλευση." }, { status: 403 });
  let json: unknown;
  try { json = await request.json(); } catch { return NextResponse.json({ error: "Μη έγκυρα στοιχεία." }, { status: 400 }); }
  const parsed = bookingSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: "Μη έγκυρα στοιχεία κράτησης." }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Απαιτείται σύνδεση." }, { status: 401 });
  }
  if (user.app_metadata.nnk_password_setup_required) return NextResponse.json({ error: "Ολοκληρώστε πρώτα την ενεργοποίηση του λογαριασμού σας." }, { status: 403 });

  const { data, error } = await supabase.rpc("request_appointment", {
    p_doctor: parsed.data.doctorId,
    p_department: parsed.data.departmentId,
    p_at: parsed.data.appointmentDate,
    p_notes: parsed.data.notes || null,
  });

  if (error) {
    return NextResponse.json({ error: "Η ώρα δεν είναι πλέον διαθέσιμη ή η κράτηση δεν επιτρέπεται. Επιλέξτε ξανά ώρα." }, { status: 409 });
  }

  return NextResponse.json({ ok: true, id: data }, { status: 201 });
}
