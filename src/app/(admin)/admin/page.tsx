import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Inbox, Newspaper, ShieldCheck } from "lucide-react";
import { requireAccount } from "@/lib/auth/session";
import { listSubmissions, submissionCounts } from "@/lib/queries/submissions";
import { SUBMISSION_STATUSES, SUBMISSION_TITLES } from "@/lib/validations/feedback";
import { DashboardHeading, EmptyState } from "@/components/dashboard/shell";
import { DashboardArtwork } from "@/components/dashboard/artwork";
import styles from "@/components/dashboard/dashboard.module.css";

export default async function AdminPage() {
  const account = await requireAccount(["admin", "doctor"]);
  if (account.role === "doctor") redirect("/admin/profile");
  const [counts, { rows }] = await Promise.all([submissionCounts(), listSubmissions({ status: "new" })]);
  return <>
    <div className={styles.overviewWelcome}>
      <DashboardHeading label="Γραμματεία / Διαχείριση" title="Επισκόπηση λειτουργίας.">Υποβολές φορμών, ενημέρωση και επικοινωνία από ένα σημείο.</DashboardHeading>
      <Link className={styles.button} href="/admin/submissions"><Inbox size={18} aria-hidden="true" />Υποβολές φορμών</Link>
    </div>
    <div className={styles.staffGrid}>
      <section className={styles.panel} aria-labelledby="dashboard-priorities">
        <div className={styles.panelHead}><h2 id="dashboard-priorities">Υποβολές ανά κατάσταση</h2><ShieldCheck size={21} aria-hidden="true" /></div>
        <div className={styles.taskList}>{Object.entries(SUBMISSION_STATUSES).map(([status, label]) => <Link key={status} href={`/admin/submissions?status=${status}`}><Inbox size={21} aria-hidden="true" /><span>{label}<strong>{counts[status as keyof typeof counts]}</strong></span><ArrowRight size={18} aria-hidden="true" /></Link>)}</div>
      </section>
      <section className={styles.panel}><div className={styles.panelHead}><h2>Ενημέρωση ιστοσελίδας</h2><Newspaper size={21} aria-hidden="true" /></div><p className={styles.supporting}>Διαχειριστείτε τις ανακοινώσεις του νοσοκομείου και την ενημέρωση των επισκεπτών.</p><Link className={styles.textLink} href="/admin/announcements">Ανακοινώσεις<ArrowRight size={18} aria-hidden="true" /></Link></section>
      <section className={styles.carePanel}><DashboardArtwork /><div className={styles.careCopy}><h2>Η γνώμη σας.<br />Η δική μας φροντίδα.</h2><p>Ο χώρος εργασίας του<br />Ναυτικού Νοσοκομείου Κρήτης.</p></div></section>
    </div>
    <section className={styles.overviewVisits} aria-labelledby="dashboard-new">
      <div className={styles.sectionBar}><h2 id="dashboard-new" className={styles.sectionTitle}>Νέες υποβολές</h2><Link className={styles.textLink} href="/admin/submissions">Όλες οι υποβολές<ArrowRight size={18} aria-hidden="true" /></Link></div>
      {!rows.length ? <EmptyState>Δεν υπάρχουν νέες υποβολές.</EmptyState> : <div className={styles.list}>{rows.slice(0, 5).map(row => <article className={styles.row} key={row.id}><div><h3>{SUBMISSION_TITLES[row.form_id]}</h3><time dateTime={row.created_at}>{new Intl.DateTimeFormat("el-GR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Athens" }).format(new Date(row.created_at))}</time></div><Link className={styles.textLink} href={`/admin/submissions/${row.id}`}>Προβολή υποβολής</Link></article>)}</div>}
    </section>
  </>;
}
