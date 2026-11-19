"use client";

import { useId, type ReactNode } from "react";
import { Ban, CalendarCheck2, CheckCheck, Clock3, PanelRightOpen, UserCheck, UserX, X } from "lucide-react";
import type { AppointmentWithRelations } from "@/types/database";
import { api, dateTime, statuses, type useTask } from "./shared";
import styles from "./calendar.module.css";

export const calendarStatuses = [
  { status: "pending", Icon: Clock3 },
  { status: "confirmed", Icon: CalendarCheck2 },
  { status: "completed", Icon: CheckCheck },
  { status: "cancelled", Icon: Ban },
] as const;

const attendanceLabels = {
  expected: "Αναμένεται",
  arrived: "Προσήλθε",
  no_show: "Δεν προσήλθε",
};
const appointmentTime = new Intl.DateTimeFormat("el-GR", {
  timeZone: "Europe/Athens", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});
const appointmentDay = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Athens", year: "numeric", month: "2-digit", day: "2-digit",
});

export function CalendarAppointment({ row, manage, task, onReschedule, now, rescheduleForm }: {
  row: AppointmentWithRelations;
  manage: boolean;
  task: ReturnType<typeof useTask>;
  onReschedule: (row: AppointmentWithRelations) => void;
  now: number;
  rescheduleForm?: ReactNode;
}) {
  const panelId = useId();
  const headingId = useId();
  const time = appointmentTime.format(new Date(row.appointment_date));
  const patient = row.patient_name || "Προσωπικό ραντεβού";
  const doctor = row.doctor?.full_name || "Χωρίς στοιχεία ιατρού";
  const StatusIcon = calendarStatuses.find(item => item.status === row.status)!.Icon;
  const startsAt = Date.parse(row.appointment_date);
  const future = startsAt > now;
  const sameDay = appointmentDay.format(new Date(row.appointment_date)) === appointmentDay.format(new Date(now));
  const canReschedule = ["pending", "confirmed"].includes(row.status) && future;
  const hasActions = manage && (canReschedule || row.status === "pending" || row.status === "confirmed");

  return (
    <article className={styles.event} data-status={row.status} data-calendar-appointment>
      <button type="button" className={styles.eventSummary} popoverTarget={panelId} aria-haspopup="dialog" aria-label={`${time} · ${patient} · ${doctor} · ${statuses[row.status]} · ${attendanceLabels[row.attendance]}`}>
        <span className={styles.eventTop}>
          <time dateTime={row.appointment_date}>{time}</time>
          <span className={styles.eventIndicators}>
            {row.attendance !== "expected" && <span title={attendanceLabels[row.attendance]} aria-hidden="true">{row.attendance === "arrived" ? <UserCheck size={14} /> : <UserX size={14} />}</span>}
            <span title={statuses[row.status]} aria-hidden="true"><StatusIcon size={15} /></span>
            <PanelRightOpen size={13} aria-hidden="true" />
          </span>
        </span>
        <strong className={styles.patient} title={patient}>{patient}</strong>
        <span className={styles.doctor} title={doctor}>{doctor}</span>
      </button>
      <div id={panelId} popover="auto" role="dialog" aria-labelledby={headingId} className={styles.eventDetails}>
        <header className={styles.detailHeading}>
          <div><h2 id={headingId}>Στοιχεία ραντεβού</h2><p>{dateTime(row.appointment_date)}</p></div>
          <button type="button" popoverTarget={panelId} popoverTargetAction="hide" aria-label="Κλείσιμο στοιχείων ραντεβού"><X size={19} aria-hidden="true" /></button>
        </header>
        <div className={styles.detailBody}>
        <p className={styles.eventState}>{statuses[row.status]} · {attendanceLabels[row.attendance]}</p>
        <dl>
          <div><dt>Ασθενής</dt><dd>{patient}</dd></div>
          <div><dt>Ιατρός</dt><dd>{doctor}</dd></div>
          {row.department && <div><dt>Τμήμα</dt><dd>{row.department.name}</dd></div>}
          <div><dt>Διάρκεια</dt><dd>{row.duration_minutes} λεπτά</dd></div>
        </dl>
        {rescheduleForm || (hasActions && <div className={styles.eventActions}>
          {canReschedule && <button type="button" disabled={task.busy} onClick={() => onReschedule(row)}>Μεταφορά</button>}
          {row.status === "pending" && <button type="button" disabled={task.busy} onClick={() => task.run(() => api(`/api/appointments/${row.id}`, "PATCH", { status: "confirmed" }))}>Επιβεβαίωση</button>}
          {row.status === "confirmed" && <>
            <button type="button" disabled={task.busy || future || !sameDay || row.attendance === "arrived"} title={!sameDay ? "Η προσέλευση καταγράφεται την ημέρα του ραντεβού." : undefined} onClick={() => task.run(() => api(`/api/appointments/${row.id}/attendance`, "POST", { attendance: "arrived" }))}>Προσήλθε</button>
            <button type="button" disabled={task.busy || startsAt + row.duration_minutes * 60000 > now || row.attendance === "no_show"} onClick={() => task.run(() => api(`/api/appointments/${row.id}/attendance`, "POST", { attendance: "no_show" }))}>Δεν προσήλθε</button>
          </>}
        </div>)}
        {task.feedback}
        </div>
      </div>
    </article>
  );
}
