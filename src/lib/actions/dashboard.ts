"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/utils/supabase/server";
import { requireAccount } from "@/lib/auth/session";
import { getResultsBucket } from "@/lib/utils";
import { ANNOUNCEMENT_CATEGORIES } from "@/lib/content/announcements";
import { ANNOUNCEMENT_IMAGES } from "@/lib/queries/announcement-media";

export type ActionFeedback = { error?: string; success?: string } | null;
const uuid = z.string().uuid();
const refreshAppointments = () => ["/portal", "/portal/appointments", "/portal/history", "/admin", "/admin/appointments"].forEach(path => revalidatePath(path));

export async function changeAppointment(_state: ActionFeedback, form: FormData): Promise<ActionFeedback> {
  await requireAccount();
  const parsed = z.object({ id: uuid, status: z.enum(["confirmed", "cancelled", "completed"]) }).safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "Μη έγκυρη ενέργεια." };
  const { error } = await (await createClient()).rpc("change_appointment_status", { p_id: parsed.data.id, p_status: parsed.data.status });
  if (error) return { error: "Η αλλαγή δεν επιτρέπεται ή το ραντεβού έχει ήδη ενημερωθεί. Ανανεώστε τη σελίδα." };
  refreshAppointments();
  return { success: "Η κατάσταση του ραντεβού ενημερώθηκε." };
}

export async function saveAnnouncement(_state: ActionFeedback, form: FormData): Promise<ActionFeedback> {
  const account = await requireAccount(["admin"]);
  const parsed = z.object({ id: uuid.optional(), title: z.string().trim().min(5).max(180), content: z.string().trim().min(20).max(30000), category: z.enum(ANNOUNCEMENT_CATEGORIES), image_path: z.enum(ANNOUNCEMENT_IMAGES.map(i => i.src) as [string, ...string[]]) }).safeParse({
    id: form.get("id") || undefined, title: form.get("title"), content: form.get("content"), category: form.get("category"), image_path: form.get("image_path"),
  });
  if (!parsed.success) return { error: "Συμπληρώστε τίτλο (5–180 χαρακτήρες), κείμενο (20–30.000 χαρακτήρες), κατηγορία και εικόνα." };
  const { id, ...fields } = parsed.data;
  const supabase = await createClient();
  let publishedAt: string | null = form.get("published") === "on" ? new Date().toISOString() : null;
  if (id && publishedAt) {
    const { data } = await supabase.from("announcements").select("published_at").eq("id", id).single();
    publishedAt = data?.published_at ?? publishedAt;
  }
  const payload = { ...fields, published_at: publishedAt, author_id: account.id };
  const { error } = id ? await supabase.from("announcements").update(payload).eq("id", id) : await supabase.from("announcements").insert(payload);
  if (error) return { error: "Η ανακοίνωση δεν αποθηκεύτηκε." };
  ["/", "/announcements", "/admin/announcements"].forEach(path => revalidatePath(path));
  if (id) revalidatePath(`/announcements/${id}`);
  return { success: publishedAt ? "Η ανακοίνωση αποθηκεύτηκε και είναι ορατή στον ιστότοπο." : "Το προσχέδιο αποθηκεύτηκε. Είναι ορατό μόνο στη διαχείριση." };
}

export async function saveDoctor(_state: ActionFeedback, form: FormData): Promise<ActionFeedback> {
  await requireAccount(["admin"]);
  const parsed = z.object({ id: uuid, full_name: z.string().trim().min(3).max(150), specialty: z.string().trim().min(2).max(120), department_id: uuid, bio: z.string().trim().max(5000) }).safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "Ελέγξτε το όνομα, την ειδικότητα και το τμήμα." };
  const { id, ...payload } = parsed.data;
  const { error } = await (await createClient()).from("doctors").update({ ...payload, is_published: form.get("is_published") === "on" }).eq("id", id);
  if (error) return { error: "Το προφίλ δεν αποθηκεύτηκε." };
  ["/admin/doctors", "/doctors", "/departments", "/portal/book"].forEach(path => revalidatePath(path));
  revalidatePath("/departments/[slug]", "page");
  return { success: "Το προφίλ ενημερώθηκε." };
}

export async function saveOwnDoctorProfile(_state: ActionFeedback, form: FormData): Promise<ActionFeedback> {
  await requireAccount(["doctor"]);
  const parsed = z.object({ bio: z.string().trim().max(5000), specialty: z.string().trim().min(2).max(120) }).safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "Ελέγξτε την ειδικότητα και το βιογραφικό." };
  const { error } = await (await createClient()).rpc("update_own_doctor_profile", { p_bio: parsed.data.bio, p_specialty: parsed.data.specialty });
  if (error) return { error: "Το προφίλ δεν αποθηκεύτηκε." };
  revalidatePath("/admin/profile"); revalidatePath("/doctors"); revalidatePath("/departments/[slug]", "page");
  return { success: "Το βιογραφικό και η ειδικότητά σας ενημερώθηκαν." };
}

export async function saveSchedule(_state: ActionFeedback, form: FormData): Promise<ActionFeedback> {
  await requireAccount(["admin"]);
  const parsed = z.object({ doctor_id: uuid, weekday: z.coerce.number().int().min(0).max(6), start_time: z.string().regex(/^\d{2}:\d{2}$/), end_time: z.string().regex(/^\d{2}:\d{2}$/), slot_minutes: z.coerce.number().int().min(5).max(120) }).safeParse(Object.fromEntries(form));
  if (!parsed.success || parsed.data.start_time >= parsed.data.end_time) return { error: "Επιλέξτε έγκυρη ημέρα, ώρα έναρξης/λήξης και διάρκεια." };
  const supabase = await createClient();
  const { data: overlap, error: readError } = await supabase.from("doctor_schedules").select("id").eq("doctor_id", parsed.data.doctor_id).eq("weekday", parsed.data.weekday).lt("start_time", parsed.data.end_time).gt("end_time", parsed.data.start_time);
  if (readError || overlap?.length) return { error: "Υπάρχει ήδη ωράριο που καλύπτει αυτές τις ώρες." };
  const { error } = await supabase.from("doctor_schedules").insert(parsed.data);
  if (error) return { error: "Το ωράριο δεν αποθηκεύτηκε." };
  revalidatePath("/admin/doctors"); revalidatePath("/admin/profile"); revalidatePath("/portal/book");
  return { success: "Το νέο ωράριο είναι διαθέσιμο για κρατήσεις." };
}

export async function uploadResult(_state: ActionFeedback, form: FormData): Promise<ActionFeedback> {
  await requireAccount(["admin", "doctor"]);
  const patient = uuid.safeParse(form.get("patient_id"));
  const title = z.string().trim().min(3).max(180).safeParse(form.get("title"));
  const file = form.get("file");
  if (!patient.success || !title.success || !(file instanceof File) || !file.size || file.size > 5 * 1024 * 1024) return { error: "Επιλέξτε ασθενή, τίτλο και PDF έως 5 MB." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") return { error: "Το αρχείο πρέπει να είναι PDF." };
  const supabase = await createClient();
  const { data: allowed } = await supabase.from("profiles").select("id").eq("id", patient.data).single();
  if (!allowed) return { error: "Δεν έχετε πρόσβαση σε αυτόν τον ασθενή." };
  const path = `${patient.data}/${crypto.randomUUID()}.pdf`;
  const bucket = getResultsBucket();
  const { error: uploadError } = await supabase.storage.from(bucket).upload(path, bytes, { contentType: "application/pdf", upsert: false });
  if (uploadError) return { error: "Το αρχείο δεν μεταφορτώθηκε." };
  const { error } = await supabase.from("test_results").insert({ patient_id: patient.data, title: title.data, storage_path: path, mime_type: "application/pdf" });
  if (error) { await supabase.storage.from(bucket).remove([path]); return { error: "Το αρχείο δεν καταχωρίστηκε." }; }
  revalidatePath("/admin/results");
  return { success: "Το PDF αποθηκεύτηκε ιδιωτικά. Πατήστε «Αποδέσμευση» για να το δει ο ασθενής." };
}

export async function releaseResult(_state: ActionFeedback, form: FormData): Promise<ActionFeedback> {
  await requireAccount(["admin", "doctor"]);
  const id = uuid.safeParse(form.get("id"));
  if (!id.success) return { error: "Μη έγκυρο αρχείο." };
  const { data, error } = await (await createClient()).from("test_results").update({ released_at: new Date().toISOString() }).eq("id", id.data).is("released_at", null).select("id");
  if (error || !data?.length) return { error: "Το αρχείο δεν ενημερώθηκε. Μπορεί να έχει ήδη αποδεσμευτεί." };
  revalidatePath("/admin/results"); revalidatePath("/portal/results"); revalidatePath("/portal");
  return { success: "Το αρχείο είναι πλέον διαθέσιμο στον ασθενή." };
}
