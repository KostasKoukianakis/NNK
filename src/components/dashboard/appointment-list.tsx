import { APPOINTMENT_STATUS_LABELS } from "@/lib/constants";
import type { DashboardAppointment } from "@/lib/queries/dashboard";
import { formatAppointmentDate } from "@/lib/queries/dashboard";
import { AppointmentAction } from "./forms";
import { EmptyState } from "./shell";
import styles from "./dashboard.module.css";

export function AppointmentList({ appointments, staff = false }: { appointments: DashboardAppointment[]; staff?: boolean }) {
  if (!appointments.length) return <EmptyState>Δεν υπάρχουν ραντεβού σε αυτή την προβολή.</EmptyState>;
  return <div className={styles.list}>{appointments.map(a => <article key={a.id} className={styles.row}>
    <div><h2>{staff ? a.patientName : a.department?.name}</h2><p>{a.doctor?.full_name} · {staff && a.department?.name}</p><time dateTime={a.appointment_date}>{formatAppointmentDate(a.appointment_date)}</time>{a.notes && <p className={styles.hint}>{a.notes}</p>}</div>
    <div><span className={styles.status} data-status={a.status}>{APPOINTMENT_STATUS_LABELS[a.status]}</span></div>
    <div className={`${styles.actions} ${styles.full}`}>
      {staff && a.status === "pending" && <AppointmentAction id={a.id} status="confirmed" label="Επιβεβαίωση" />}
      {staff && a.status === "confirmed" && new Date(a.appointment_date) <= new Date() && <AppointmentAction id={a.id} status="completed" label="Ολοκλήρωση επίσκεψης" />}
      {["pending", "confirmed"].includes(a.status) && (staff || new Date(a.appointment_date) > new Date()) && <AppointmentAction id={a.id} status="cancelled" label="Ακύρωση ραντεβού" secondary />}
    </div>
  </article>)}</div>;
}
