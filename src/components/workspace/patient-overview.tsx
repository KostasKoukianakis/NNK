"use client";

import Link from "next/link";
import { ArrowDownToLine, ArrowRight, CalendarDays, Clock3, FileText, Plus, RefreshCw, ShieldCheck } from "lucide-react";
import { PortalArtwork } from "./portal-artwork";
import { Badge, DataState, dateTime } from "./shared";

export interface PatientOverviewData {
  appointments?: Record<string, number>;
  next?: { id: string; appointment_date: string; status: string }[];
  results?: { total: number; unreleased: number };
}

export function PatientOverview({ data, loading, error, refreshing, onRefresh }: {
  data?: PatientOverviewData;
  loading: boolean;
  error: Error | null;
  refreshing: boolean;
  onRefresh: () => void;
}) {
  const next = data?.next?.[0];
  const results = data?.results?.total ?? 0;
  const pending = data?.appointments?.pending ?? 0;
  return (
    <div className="patient-overview">
      <header className="portal-welcome">
        <div>
          <h1>Η φροντίδα σας, <span>σε ένα σημείο.</span></h1>
          <p>Τα ραντεβού, οι εξετάσεις και οι ενημερώσεις σας. Με τον δικό σας ρυθμό.</p>
        </div>
        <div className="patient-overview-actions">
          <button type="button" onClick={onRefresh} disabled={refreshing} className="portal-refresh"><RefreshCw size={16} aria-hidden="true" className={refreshing ? "is-refreshing" : undefined} />{refreshing ? "Ανανέωση…" : "Ανανέωση"}</button>
          <Link className="portal-button portal-button-primary" href="/portal/book"><Plus size={19} aria-hidden="true" /> Νέο ραντεβού</Link>
        </div>
      </header>

      <DataState loading={loading} error={error}>
        {data && (
          <div className="portal-dashboard-grid">
            <section className="portal-panel portal-next">
              <div className="portal-section-head"><h2>Το επόμενο ραντεβού σας</h2><CalendarDays size={21} /></div>
              {next ? (
                <>
                  <div className="portal-appointment-date">
                    <span className="portal-date-tile">
                      <strong>{new Intl.DateTimeFormat("el-GR", { day: "2-digit", timeZone: "Europe/Athens" }).format(new Date(next.appointment_date))}</strong>
                      <span>{new Intl.DateTimeFormat("el-GR", { month: "short", timeZone: "Europe/Athens" }).format(new Date(next.appointment_date))}</span>
                    </span>
                    <div><p>{dateTime(next.appointment_date)}</p><Badge status={next.status} /></div>
                  </div>
                  <p className="portal-supporting">Δείτε τις λεπτομέρειες και προετοιμαστείτε για την επίσκεψή σας.</p>
                  <Link className="portal-text-link" href="/portal/appointments">Λεπτομέρειες ραντεβού <ArrowRight size={18} /></Link>
                </>
              ) : (
                <>
                  <div className="portal-appointment-empty"><span className="portal-calendar-icon"><CalendarDays size={30} strokeWidth={1.5} /></span><h3>Μια καλή στιγμή<br />να φροντίσετε εσάς.</h3></div>
                  <p className="portal-supporting">Δεν έχετε προσεχές ραντεβού. Βρείτε κλινική, ιατρό και την ώρα που σας εξυπηρετεί.</p>
                  <Link className="portal-text-link" href="/portal/book">Δείτε τις διαθέσιμες ώρες <ArrowRight size={18} /></Link>
                </>
              )}
              <div className="portal-next-footer"><ShieldCheck size={15} /><span>Προσωπική και ασφαλής πρόσβαση</span></div>
            </section>


            <section className="portal-panel portal-results">
              <div className="portal-section-head"><h2>Αποτελέσματα εξετάσεων</h2><FileText size={21} /></div>
              <div className="portal-result-count"><strong>{results}</strong><span>{results === 1 ? "διαθέσιμο αποτέλεσμα" : "διαθέσιμα αποτελέσματα"}</span></div>
              <p className="portal-supporting">{results ? "Τα εκδοθέντα αποτελέσματά σας είναι έτοιμα για προβολή και λήψη." : "Μόλις εκδοθούν οι εξετάσεις σας, θα τις βρείτε εδώ."}</p>
              <Link className="portal-text-link" href="/portal/results">Προβολή αποτελεσμάτων <ArrowDownToLine size={18} /></Link>
            </section>

            <section className="portal-panel portal-pending">
              <div className="portal-section-head"><h2>Αιτήματα ραντεβού</h2><Clock3 size={21} /></div>
              <div className="portal-result-count"><strong>{pending}</strong><span>σε αναμονή επιβεβαίωσης</span></div>
              <p className="portal-supporting">{pending ? "Η γραμματεία θα επιβεβαιώσει τα αιτήματά σας. Παρακολουθήστε την εξέλιξή τους." : "Δεν υπάρχουν εκκρεμή αιτήματα. Όλες οι ενημερώσεις σας βρίσκονται στο Portal."}</p>
              <Link className="portal-text-link" href="/portal/notifications">Οι ενημερώσεις μου <ArrowRight size={18} /></Link>
            </section>

            <section className="portal-care-panel" aria-labelledby="portal-care-title">
              <PortalArtwork />
              <div className="portal-care-copy"><h2 id="portal-care-title">Κοντά σας.<br />Σε κάθε επόμενο βήμα.</h2><p>Η σύνδεσή σας με το<br />Ναυτικό Νοσοκομείο Κρήτης.</p></div>
              <Link className="portal-care-link" href="/portal/profile" aria-label="Προβολή του προφίλ μου"><ArrowRight size={21} /></Link>
            </section>

            <Link className="portal-panel portal-profile-card" href="/portal/profile">
              <div><h2>Τα στοιχεία σας,<br />πάντα ενημερωμένα.</h2><p>Διαχειριστείτε το προσωπικό σας προφίλ.</p><span className="portal-text-link">Το προφίλ μου <ArrowRight size={18} /></span></div>
              <PortalArtwork kind="figure" />
            </Link>

            {data.next && data.next.length > 1 && (
              <section className="portal-panel portal-upcoming">
                <div className="portal-section-head"><h2>Στο πρόγραμμά σας</h2><Link href="/portal/appointments">Προβολή όλων <ArrowRight size={16} /></Link></div>
                <ul>{data.next.slice(1).map(row => <li key={row.id}><CalendarDays size={19} /><span>{dateTime(row.appointment_date)}</span><Badge status={row.status} /></li>)}</ul>
              </section>
            )}
          </div>
        )}
      </DataState>
    </div>
  );
}
