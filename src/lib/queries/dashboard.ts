import "server-only";
import { createClient } from "@/utils/supabase/server";
import { requireAccount } from "@/lib/auth/session";
import type { AppointmentStatus } from "@/types/database";

export type DashboardAppointment = {
  id: string; patient_id: string; appointment_date: string; status: AppointmentStatus; notes: string | null;
  doctor: { id: string; full_name: string; specialty: string } | null;
  department: { name: string } | null;
  patientName: string;
};

export async function dashboardAppointments() {
  const account = await requireAccount();
  const supabase = await createClient();
  let query = supabase.from("appointments").select("id, patient_id, appointment_date, status, notes, doctor:doctors(id,full_name,specialty), department:departments(name)").order("appointment_date", { ascending: true }).limit(300);
  if (account.role === "patient") query = query.eq("patient_id", account.id);
  if (account.role === "doctor") {
    const { data, error } = await supabase.from("doctors").select("id").eq("user_id", account.id);
    if (error) throw new Error("Δεν ήταν δυνατή η φόρτωση του ιατρικού προφίλ.");
    if (!data?.length) return [];
    query = query.in("doctor_id", data.map(d => d.id));
  }
  const { data, error } = await query;
  if (error) throw new Error("Δεν ήταν δυνατή η φόρτωση των ραντεβού.");
  const rows = (data ?? []) as unknown as Omit<DashboardAppointment, "patientName">[];
  const ids = [...new Set(rows.map(a => a.patient_id))];
  const { data: profiles, error: profileError } = ids.length ? await supabase.from("profiles").select("id,full_name").in("id", ids) : { data: [], error: null };
  if (profileError) throw new Error("Δεν ήταν δυνατή η φόρτωση των ονομάτων.");
  const names = new Map((profiles ?? []).map(p => [p.id as string, p.full_name as string]));
  return rows.map(row => ({ ...row, patientName: names.get(row.patient_id) || "Ασθενής" }));
}

export async function dashboardResults() {
  await requireAccount();
  const supabase = await createClient();
  const { data, error } = await supabase.from("test_results").select("id,patient_id,title,ordered_at,released_at").order("ordered_at", { ascending: false }).limit(200);
  if (error) throw new Error("Δεν ήταν δυνατή η φόρτωση των αποτελεσμάτων.");
  return (data ?? []) as { id: string; patient_id: string; title: string; ordered_at: string; released_at: string | null }[];
}

export function formatAppointmentDate(value: string) {
  return new Intl.DateTimeFormat("el-GR", { dateStyle: "full", timeStyle: "short", timeZone: "Europe/Athens" }).format(new Date(value));
}
