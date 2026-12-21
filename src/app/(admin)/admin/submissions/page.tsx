import Link from "next/link";
import { DashboardHeading, EmptyState } from "@/components/dashboard/shell";
import { listSubmissions } from "@/lib/queries/submissions";
import { SUBMISSION_STATUSES, SUBMISSION_TITLES } from "@/lib/validations/feedback";
import styles from "@/components/dashboard/dashboard.module.css";

export default async function SubmissionsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const form = typeof params.form === "string" && Object.hasOwn(SUBMISSION_TITLES, params.form) ? params.form : "";
  const status = typeof params.status === "string" && Object.hasOwn(SUBMISSION_STATUSES, params.status) ? params.status : "";
  const page = Math.min(10000, Math.max(1, Number(params.page) || 1)) | 0;
  const { rows, count } = await listSubmissions({ form, status, page });
  const pageHref = (next: number) => `/admin/submissions?${new URLSearchParams({ form, status, page: String(next) })}`;
  return <>
    <DashboardHeading label="Γραμματεία / Διαχείριση" title="Υποβολές φορμών"><p>Μηνύματα επικοινωνίας, παράπονα, ευχαριστίες και ερωτηματολόγια σε ένα σημείο.</p></DashboardHeading>
    <section className={styles.panel}>
      <form className={styles.form} action="/admin/submissions">
        <div className={styles.columns}>
          <label>Είδος φόρμας<select name="form" defaultValue={form}><option value="">Όλα τα είδη</option>{Object.entries(SUBMISSION_TITLES).map(([id, title]) => <option value={id} key={id}>{title}</option>)}</select></label>
          <label>Κατάσταση<select name="status" defaultValue={status}><option value="">Όλες οι καταστάσεις</option>{Object.entries(SUBMISSION_STATUSES).map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label>
        </div>
        <div><button className="dash-button">Εφαρμογή φίλτρων</button></div>
      </form>
    </section>
    <section className={styles.panel} aria-labelledby="submissions-heading">
      <h2 id="submissions-heading">Υποβολές ({count})</h2>
      {!rows.length ? <EmptyState>Δεν υπάρχουν υποβολές με αυτά τα φίλτρα.</EmptyState> : <div className={styles.list}>{rows.map(row => <article className={styles.row} key={row.id}>
        <div><h3><Link href={`/admin/submissions/${row.id}`}>{SUBMISSION_TITLES[row.form_id]}</Link></h3><time dateTime={row.created_at}>{new Intl.DateTimeFormat("el-GR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Athens" }).format(new Date(row.created_at))}</time></div>
        <span className={styles.status}>{SUBMISSION_STATUSES[row.status]}</span><Link className={styles.textLink} href={`/admin/submissions/${row.id}`}>Προβολή υποβολής</Link>
      </article>)}</div>}
      <nav className={styles.actions} aria-label="Σελίδες υποβολών">
        {page > 1 && <Link className={styles.textLink} href={pageHref(page - 1)}>Προηγούμενη</Link>}
        <span>Σελίδα {page} από {Math.max(1, Math.ceil(count / 25))}</span>
        {page * 25 < count && <Link className={styles.textLink} href={pageHref(page + 1)}>Επόμενη</Link>}
      </nav>
    </section>
    {process.env.NNK_FORM_EMAIL_NOTIFICATIONS !== "true" && <p className={styles.supporting}>Οι ειδοποιήσεις email δεν έχουν ενεργοποιηθεί ακόμη. Όλες οι υποβολές παραλαμβάνονται εδώ.</p>}
  </>;
}
