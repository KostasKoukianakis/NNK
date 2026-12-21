import { requireAccount } from "@/lib/auth/session";
import { ROLE_LABELS } from "@/lib/auth/roles";
import { createClient } from "@/utils/supabase/server";
import { DashboardHeading } from "@/components/dashboard/shell";
import type { UserRole } from "@/types/database";
import styles from "@/components/dashboard/dashboard.module.css";

export default async function AccountsPage() {
  await requireAccount(["admin"]);
  const client = await createClient();
  const [{ data: users, error }, { data: profiles, error: profileError }] = await Promise.all([
    client.from("users").select("id,role").in("role", ["admin", "doctor"]).order("created_at"),
    client.from("profiles").select("id,full_name"),
  ]);
  if (error || profileError) throw new Error("Δεν ήταν δυνατή η φόρτωση των λογαριασμών.");
  const names = new Map((profiles ?? []).map(row => [row.id, row.full_name]));
  return <><DashboardHeading label="Διαχείριση" title="Λογαριασμοί προσωπικού"><p>Οι υπηρεσιακοί λογαριασμοί εκδίδονται από τον διαχειριστή του ΝΝΚ. Η εγγραφή ασθενών και τα ραντεβού εξυπηρετούνται από το επίσημο σύστημα του νοσοκομείου.</p></DashboardHeading><section className={styles.panel}><h2>Πρόσβαση προσωπικού</h2><div className={styles.list}>{(users ?? []).map(row => <article className={styles.row} key={row.id}><h3>{names.get(row.id) || "Λογαριασμός"}</h3><span>{ROLE_LABELS[row.role as UserRole]}</span></article>)}</div></section></>;
}
