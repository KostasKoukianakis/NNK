import Link from "next/link";
import { ArrowDownToLine, ArrowRight, CalendarDays, FileText, HeartPulse, Plus, ShieldCheck } from "lucide-react";
import { requireAccount } from "@/lib/auth/session";
import { dashboardAppointments, dashboardResults, formatAppointmentDate } from "@/lib/queries/dashboard";
import { DashboardHeading } from "@/components/dashboard/shell";
import { AppointmentList } from "@/components/dashboard/appointment-list";
import { DashboardArtwork } from "@/components/dashboard/artwork";
import { APPOINTMENT_STATUS_LABELS } from "@/lib/constants";
import styles from "@/components/dashboard/dashboard.module.css";

export default async function PortalPage() {
  await requireAccount(["patient"]);
  const [rows,results] = await Promise.all([dashboardAppointments(),dashboardResults()]);
  const upcoming = rows.filter(a=>["pending","confirmed"].includes(a.status) && new Date(a.appointment_date)>new Date());
  const next = upcoming[0];
  const completed = rows.filter(a=>a.status==="completed").length;
  return <>
    <div className={styles.overviewWelcome}>
      <DashboardHeading label="Ο προσωπικός σας χώρος" title="Η φροντίδα σας, σε ένα σημείο.">Δείτε τα ραντεβού σας, το ιστορικό επισκέψεων και τα διαθέσιμα αρχεία σας.</DashboardHeading>
      <Link className={styles.button} href="/portal/book"><Plus size={19} aria-hidden="true" />Νέο ραντεβού</Link>
    </div>
    <div className={styles.patientGrid}>
      <section className={`${styles.panel} ${styles.nextPanel}`} aria-labelledby="patient-next">
        <div className={styles.panelHead}><h2 id="patient-next">Το επόμενο ραντεβού σας</h2><CalendarDays size={21} aria-hidden="true" /></div>
        {next ? <>
          <div className={styles.appointmentDate}>
            <span className={styles.dateTile} aria-hidden="true"><strong>{new Intl.DateTimeFormat("el-GR", { day:"2-digit", timeZone:"Europe/Athens" }).format(new Date(next.appointment_date))}</strong><span>{new Intl.DateTimeFormat("el-GR", { month:"short", timeZone:"Europe/Athens" }).format(new Date(next.appointment_date))}</span></span>
            <div><p>{next.department?.name}</p><time dateTime={next.appointment_date}>{formatAppointmentDate(next.appointment_date)}</time><p className="mt-2"><span className={styles.status} data-status={next.status}>{APPOINTMENT_STATUS_LABELS[next.status]}</span></p></div>
          </div>
          <p className={styles.supporting}>{next.doctor?.full_name}</p>
        </> : <p className={`${styles.supporting} my-6`}>Δεν έχετε προσεχές ραντεβού. Βρείτε την κλινική, τον ιατρό και την ώρα που σας εξυπηρετεί.</p>}
        <Link className={styles.textLink} href={next ? "/portal/appointments" : "/portal/book"}>{next ? "Λεπτομέρειες ραντεβού" : "Δείτε τις διαθέσιμες ώρες"}<ArrowRight size={18} aria-hidden="true" /></Link>
        <div className={styles.nextFooter}><CalendarDays size={16} aria-hidden="true" /><span>{upcoming.length} {upcoming.length === 1 ? "επόμενο ραντεβού" : "επόμενα ραντεβού"}</span></div>
      </section>
      <section className={`${styles.panel} ${styles.metricPanel}`}>
        <div className={styles.panelHead}><h2>Αποτελέσματα εξετάσεων</h2><FileText size={21} aria-hidden="true" /></div>
        <div className={styles.metricCount}><strong>{results.length}</strong><span>{results.length === 1 ? "διαθέσιμο αρχείο" : "διαθέσιμα αρχεία"}</span></div>
        <p className={styles.supporting}>Τα αρχεία που έχουν αποδεσμευτεί για εσάς, έτοιμα για προβολή και λήψη.</p>
        <Link className={styles.textLink} href="/portal/results">Προβολή αποτελεσμάτων<ArrowDownToLine size={18} aria-hidden="true" /></Link>
      </section>
      <section className={`${styles.panel} ${styles.metricPanel}`}>
        <div className={styles.panelHead}><h2>Ιστορικό φροντίδας</h2><HeartPulse size={21} aria-hidden="true" /></div>
        <div className={styles.metricCount}><strong>{completed}</strong><span>{completed === 1 ? "ολοκληρωμένη επίσκεψη" : "ολοκληρωμένες επισκέψεις"}</span></div>
        <p className={styles.supporting}>Οι επισκέψεις σας στο νοσοκομείο, συγκεντρωμένες στον προσωπικό σας χώρο.</p>
        <Link className={styles.textLink} href="/portal/history">Ιστορικό επισκέψεων<ArrowRight size={18} aria-hidden="true" /></Link>
      </section>
      <section className={styles.carePanel} aria-labelledby="patient-care">
        <DashboardArtwork />
        <div className={styles.careCopy}><h2 id="patient-care">Κοντά σας.<br />Σε κάθε επόμενο βήμα.</h2><p>Η σύνδεσή σας με το<br />Ναυτικό Νοσοκομείο Κρήτης.</p></div>
      </section>
      <Link className={`${styles.panel} ${styles.securityBanner}`} href="/account/security">
        <div><h2>Η πρόσβασή σας,<br />προσωπική και ασφαλής.</h2><p>Διαχειριστείτε τον προσωπικό σας κωδικό.</p><span className={styles.textLink}><ShieldCheck size={17} aria-hidden="true" />Ασφάλεια λογαριασμού<ArrowRight size={18} aria-hidden="true" /></span></div>
        <DashboardArtwork kind="figure" />
      </Link>
    </div>
    <section className={styles.overviewVisits} aria-labelledby="patient-upcoming">
      <div className={styles.sectionBar}><h2 id="patient-upcoming" className={styles.sectionTitle}>Οι επόμενες επισκέψεις σας</h2><Link className={styles.textLink} href="/portal/appointments">Όλα τα ραντεβού<ArrowRight size={18} aria-hidden="true" /></Link></div>
      <AppointmentList appointments={upcoming.slice(0,5)} />
    </section>
  </>;
}
