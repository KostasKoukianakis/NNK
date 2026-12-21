import { requireAccount } from "@/lib/auth/session";
import { createClient } from "@/utils/supabase/server";
import { DashboardHeading, EmptyState } from "@/components/dashboard/shell";
import { DoctorForm, ScheduleForm } from "@/components/dashboard/forms";
import type { Doctor } from "@/types/database";
import styles from "@/components/dashboard/dashboard.module.css";
const days = ["Κυριακή", "Δευτέρα", "Τρίτη", "Τετάρτη", "Πέμπτη", "Παρασκευή", "Σάββατο"];

export default async function AdminDoctorsPage() {
  await requireAccount(["admin"]);
  const supabase = await createClient();
  const [doctors, departments, schedules] = await Promise.all([supabase.from("doctors").select("*").order("full_name"), supabase.from("departments").select("id,name"), supabase.from("doctor_schedules").select("*").order("weekday").order("start_time")]);
  if (doctors.error || departments.error || schedules.error) throw new Error("Δεν ήταν δυνατή η φόρτωση του μητρώου.");
  return <><DashboardHeading label="Προσωπικό" title="Μητρώο ιατρών"><p>Βιογραφικά, δημοσίευση προφίλ και εβδομαδιαίο ωράριο για τα ηλεκτρονικά ραντεβού.</p></DashboardHeading>{!doctors.data?.length ? <EmptyState>Δεν υπάρχουν ακόμη ιατροί.</EmptyState> : doctors.data.map(doctor => <section className={styles.panel} key={doctor.id}><h2>{doctor.full_name}</h2><div className={styles.split}><DoctorForm doctor={doctor as Doctor} departments={departments.data ?? []} /><div><h3 className={styles.sectionTitle}>Εβδομαδιαίο ωράριο</h3><ul className="mb-6 grid gap-2">{schedules.data?.filter(row => row.doctor_id === doctor.id).map(row => <li key={row.id}>{days[row.weekday]} · {row.start_time.slice(0,5)}–{row.end_time.slice(0,5)} · {row.slot_minutes}′</li>)}</ul><ScheduleForm doctorId={doctor.id} /></div></div></section>)}</>;
}
