import { requireAccount } from "@/lib/auth/session";
import { createClient } from "@/utils/supabase/server";
import { dashboardResults, formatAppointmentDate } from "@/lib/queries/dashboard";
import { DashboardHeading, EmptyState } from "@/components/dashboard/shell";
import { ResultUploadForm, ReleaseResultForm } from "@/components/dashboard/forms";
import styles from "@/components/dashboard/dashboard.module.css";

export default async function StaffResultsPage() {
  const account = await requireAccount(["admin", "doctor"]);
  const supabase = await createClient();
  const results = await dashboardResults();
  let patientIds: string[] = [];
  if (account.role === "admin") {
    const { data, error } = await supabase.from("users").select("id").eq("role", "patient");
    if (error) throw new Error("Δεν ήταν δυνατή η φόρτωση των ασθενών.");
    patientIds = (data ?? []).map(row => row.id);
  } else {
    const { data, error } = await supabase.from("appointments").select("patient_id");
    if (error) throw new Error("Δεν ήταν δυνατή η φόρτωση των ασθενών.");
    patientIds = [...new Set((data ?? []).map(row => row.patient_id as string))];
  }
  const { data: patients, error } = patientIds.length ? await supabase.from("profiles").select("id,full_name").in("id", patientIds) : { data: [], error: null };
  if (error) throw new Error("Δεν ήταν δυνατή η φόρτωση των ασθενών.");
  const names = new Map((patients ?? []).map(row => [row.id, row.full_name]));
  return <><DashboardHeading label="Ιδιωτικά αρχεία" title="Αποτελέσματα εξετάσεων"><p>Μεταφορτώστε το PDF και αποδεσμεύστε το όταν είναι έτοιμο για τον ασθενή.</p></DashboardHeading>
    <section className={styles.panel}><h2>Νέο αρχείο</h2>{patients?.length ? <ResultUploadForm patients={patients} /> : <EmptyState>Δεν υπάρχουν διαθέσιμοι ασθενείς.</EmptyState>}</section>
    <section className={styles.panel}><h2>Καταχωρισμένα αρχεία</h2>{!results.length ? <EmptyState>Δεν έχουν καταχωριστεί αρχεία.</EmptyState> : <div className={styles.list}>{results.map(row => <article key={row.id} className={styles.row}><div><h3>{row.title}</h3><p>{names.get(row.patient_id) || "Ασθενής"}</p><p>{formatAppointmentDate(row.ordered_at)}</p><span>{row.released_at ? "Διαθέσιμο στον ασθενή" : "Σε αναμονή αποδέσμευσης"}</span></div><div className={styles.actions}><a className="dash-button secondary" href={`/api/results/${row.id}`} target="_blank" rel="noopener noreferrer">Άνοιγμα PDF</a>{!row.released_at && <ReleaseResultForm id={row.id} />}</div></article>)}</div>}</section>
  </>;
}
