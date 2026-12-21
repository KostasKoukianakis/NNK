import { requireAccount } from "@/lib/auth/session";
import { createClient } from "@/utils/supabase/server";
import { DashboardHeading, EmptyState } from "@/components/dashboard/shell";
import { DoctorForm } from "@/components/dashboard/forms";
import type { Doctor } from "@/types/database";
import styles from "@/components/dashboard/dashboard.module.css";

export default async function DoctorProfilePage() {
  const account = await requireAccount(["doctor"]);
  const { data, error } = await (await createClient()).from("doctors").select("*").eq("user_id", account.id);
  if (error) throw new Error("Δεν ήταν δυνατή η φόρτωση του προφίλ.");
  return <><DashboardHeading label="Ιατρός" title="Το προφίλ μου" />{data?.length ? data.map(doctor => <section className={styles.panel} key={doctor.id}><h2>{doctor.full_name}</h2><DoctorForm doctor={doctor as Doctor} departments={[]} own /></section>) : <EmptyState>Ο λογαριασμός σας δεν έχει συνδεθεί ακόμη με ιατρικό προφίλ.</EmptyState>}</>;
}
