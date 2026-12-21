import { requireAccount } from "@/lib/auth/session";
import { createClient } from "@/utils/supabase/server";
import { DashboardHeading, EmptyState } from "@/components/dashboard/shell";
import { AnnouncementForm } from "@/components/dashboard/forms";
import type { Announcement } from "@/types/database";
import styles from "@/components/dashboard/dashboard.module.css";

export default async function AdminAnnouncementsPage() {
  await requireAccount(["admin"]);
  const { data, error } = await (await createClient()).from("announcements").select("*").order("created_at", { ascending: false });
  if (error) throw new Error("Δεν ήταν δυνατή η φόρτωση των ανακοινώσεων.");
  return <><DashboardHeading label="Περιεχόμενο ιστοτόπου" title="Ανακοινώσεις"><p>Δημιουργήστε προσχέδιο ή δημοσιεύστε μια ανακοίνωση. Οι δημοσιευμένες εμφανίζονται και στην αρχική σελίδα.</p></DashboardHeading>
    <section className={styles.panel}><h2>Νέα ανακοίνωση</h2><AnnouncementForm /></section>
    <section className={styles.panel}><h2>Αρχείο ανακοινώσεων</h2>{!data?.length ? <EmptyState>Δεν υπάρχουν ακόμη ανακοινώσεις.</EmptyState> : <div className={styles.list}>{data.map(article => <details key={article.id} className={styles.editor}><summary>{article.title}<span className={styles.status}>{article.published_at ? "Δημοσιευμένη" : "Προσχέδιο"}</span></summary><AnnouncementForm article={article as Announcement} /></details>)}</div>}</section>
  </>;
}
