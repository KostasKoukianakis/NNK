"use client";

import Link from "next/link";
import { ArrowRight, CalendarDays, FileText, Newspaper, Plus, RefreshCw, ShieldCheck } from "lucide-react";
import { PortalArtwork } from "./portal-artwork";
import { ContactAlert } from "./contact-alert";
import { Badge, DataState, dateTime, Table, type SessionUser } from "./shared";

export interface OverviewData {
  appointments?: Record<string, number>;
  next?: { id: string; appointment_date: string; status: string }[];
  results?: { total: number; unreleased: number };
  content?: { drafts: number; published: number; scheduled: number };
}

export function StaffOverview({ user, data, loading, error, refreshing, onRefresh }: {
  user: SessionUser;
  data?: OverviewData;
  loading: boolean;
  error: Error | null;
  refreshing: boolean;
  onRefresh: () => void;
}) {
  const clinical = user.permissions.includes("appointment:manage");
  const refreshControl = <button type="button" className="portal-refresh" disabled={refreshing} onClick={onRefresh}><RefreshCw size={16} aria-hidden="true" className={refreshing ? "is-refreshing" : undefined} />{refreshing ? "Ανανέωση…" : "Ανανέωση"}</button>;
  if (!clinical) return (
    <div className="staff-overview staff-content-overview">
      <header className="portal-welcome">
        <div><h1>Διαχείριση ιστοσελίδας</h1><p>Δημιουργήστε νέα, ενημερώστε τις πληροφορίες και διαχειριστείτε τις εικόνες του ΝΝΚ.</p></div>
        <div className="staff-overview-actions">
          {refreshControl}
          <Link className="portal-button portal-button-primary" href="/admin/announcements?new=1"><Plus size={19} aria-hidden="true" />Νέα δημοσίευση</Link>
        </div>
      </header>
      <ContactAlert enabled={user.permissions.includes("contact:manage")} />
      <DataState loading={loading} error={error}>
        {data?.content && <section className="portal-panel cms-home-publishing" aria-labelledby="content-home-title">
          <h2 id="content-home-title">Νέα & ανακοινώσεις</h2>
          <p className="portal-supporting">Συνεχίστε ένα πρόχειρο ή ελέγξτε τις υπάρχουσες δημοσιεύσεις.</p>
          <dl className="cms-home-counts"><div><dt>Πρόχειρα</dt><dd>{data.content.drafts}</dd></div><div><dt>Δημοσιευμένα</dt><dd>{data.content.published}</dd></div><div><dt>Προγραμματισμένα</dt><dd>{data.content.scheduled}</dd></div></dl>
          <Link className="portal-text-link" href="/admin/announcements">Προβολή δημοσιεύσεων <ArrowRight size={18} aria-hidden="true" /></Link>
        </section>}
      </DataState>
      <section className="cms-home-links" aria-label="Πληροφορίες και εικόνες ιστοσελίδας">
        <Link href="/admin/site-content"><span><strong>Σελίδες & επικοινωνία</strong><span>Τηλέφωνα, ωράριο, οδηγίες και συχνές ερωτήσεις.</span></span><ArrowRight size={20} aria-hidden="true" /></Link>
        <Link href="/admin/media"><span><strong>Βιβλιοθήκη εικόνων</strong><span>Μεταφόρτωση και προετοιμασία εικόνων για τις δημοσιεύσεις.</span></span><ArrowRight size={20} aria-hidden="true" /></Link>
      </section>
    </div>
  );
  return (
    <div className="staff-overview">
      <header className="portal-welcome">
        <div>
          <h1>Επισκόπηση <span>λειτουργίας.</span></h1>
          <p>{clinical ? "Ραντεβού, αποτελέσματα και εκκρεμότητες." : "Οι ενημερώσεις και οι πληροφορίες της ιστοσελίδας."} Όλα όσα χρειάζεστε για το επόμενο βήμα.</p>
        </div>
        <div className="staff-overview-actions">
          {refreshControl}
          <Link className="portal-button portal-button-primary" href={clinical ? "/admin/calendar" : "/admin/announcements"}>
            {clinical ? <CalendarDays size={19} /> : <Newspaper size={19} />}
            {clinical ? "Άνοιγμα ημερολογίου" : "Διαχείριση περιεχομένου"}
          </Link>
        </div>
      </header>
      <ContactAlert enabled={user.permissions.includes("contact:manage")} />
      <DataState loading={loading} error={error}>
        {data && <div className="staff-dashboard-grid">
          <section className="portal-panel staff-task-panel" aria-labelledby="staff-tasks-title">
            <div className="portal-section-head"><h2 id="staff-tasks-title">Σειρά προτεραιότητας</h2><ShieldCheck size={21} /></div>
            <div className="staff-task-list">
              {data.appointments && <Link href="/admin/appointments"><CalendarDays size={21} /><span>Ραντεβού σε αναμονή<strong>{data.appointments.pending ?? 0}</strong></span><ArrowRight size={19} /></Link>}
              {data.results && <Link href="/admin/results"><FileText size={21} /><span>Αποτελέσματα προς έκδοση<strong>{data.results.unreleased}</strong></span><ArrowRight size={19} /></Link>}
              {data.content && <Link href="/admin/announcements"><Newspaper size={21} /><span>Πρόχειρα προς δημοσίευση<strong>{data.content.drafts}</strong></span><ArrowRight size={19} /></Link>}
            </div>
          </section>
          {data.next && <section className="portal-panel staff-next-panel">
            <div className="portal-section-head"><h2>Επόμενα ραντεβού</h2><CalendarDays size={21} /></div>
            {data.next.length ? <Table label="Επόμενα ραντεβού" headers={["Ημερομηνία / ώρα", "Κατάσταση", "Ενέργεια"]}>
              {data.next.map(row => <tr key={row.id}><td>{dateTime(row.appointment_date)}</td><td><Badge status={row.status} /></td><td><Link className="workspace-link-button" href="/admin/appointments">Προβολή ραντεβού</Link></td></tr>)}
            </Table> : <p className="portal-supporting">Δεν υπάρχουν προσεχή ραντεβού. Τα νέα αιτήματα θα εμφανίζονται εδώ.</p>}
          </section>}
          <section className="portal-care-panel staff-care-panel" aria-labelledby="staff-care-title">
            <PortalArtwork />
            <div className="portal-care-copy"><h2 id="staff-care-title">Οργάνωση.<br />Συνέχεια στη φροντίδα.</h2><p>Ο χώρος εργασίας του<br />Ναυτικού Νοσοκομείου Κρήτης.</p></div>
          </section>
          {data.content && <section className="portal-panel staff-publishing-panel">
            <div><h2>Δημοσιεύσεις</h2><p className="portal-supporting">Η εικόνα του περιεχομένου σας.</p></div>
            <dl><div><dt>Δημοσιευμένα</dt><dd>{data.content.published}</dd></div><div><dt>Προγραμματισμένα</dt><dd>{data.content.scheduled}</dd></div></dl>
            <Link className="portal-text-link" href="/admin/announcements">Άνοιγμα CMS <ArrowRight size={18} /></Link>
          </section>}
        </div>}
      </DataState>
    </div>
  );
}
