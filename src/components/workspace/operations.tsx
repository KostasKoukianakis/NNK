"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, RefreshCw } from "lucide-react";
import { CalendarAppointment, calendarStatuses } from "./calendar-appointment";
import styles from "./calendar.module.css";
import type {
  AppointmentWithRelations,
  Doctor,
  Department,
} from "@/types/database";
import {
  api,
  Badge,
  DataState,
  dateTime,
  Field,
  Heading,
  PAGE_SIZE,
  statuses,
  Pager,
  Table,
  TaskForm,
  text,
  useData,
  useTask,
  type SessionUser,
} from "./shared";

const attendanceLabels: Record<string, string> = {
  expected: "Αναμένεται",
  arrived: "Προσήλθε",
  no_show: "Δεν προσήλθε",
};
const today = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Athens",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
function addDays(day: string, n: number) {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export function athensInput(value: string) {
  const initial = Date.parse(`${value}:00Z`);
  let guess = initial;
  for (let i = 0; i < 3; i++) {
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat("en-CA", {
        timeZone: "Europe/Athens",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      })
        .formatToParts(new Date(guess))
        .map((p) => [p.type, p.value]),
    );
    const rendered = Date.parse(
      `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:00Z`,
    );
    const delta = rendered - initial;
    if (!delta) return new Date(guess).toISOString();
    guess -= delta;
  }
  throw new Error(
    "Η ώρα δεν υπάρχει λόγω αλλαγής θερινής ώρας. Επιλέξτε άλλη ώρα.",
  );
}
function SlotPicker({
  doctorId,
  name = "appointment_date",
}: {
  doctorId: string;
  name?: string;
}) {
  const slots = useData<string[]>(`/api/availability?doctor_id=${doctorId}`);
  return (
    <>
      <Field label="Διαθέσιμη ώρα (Ελλάδα)">
        <select
          name={name}
          required
          defaultValue=""
          disabled={!slots.data?.length}
        >
          <option value="">Επιλέξτε ώρα</option>
          {slots.data?.map((slot) => (
            <option key={slot} value={slot}>
              {dateTime(slot)}
            </option>
          ))}
        </select>
      </Field>
      <DataState
        loading={slots.isPending}
        error={slots.error}
        empty={!slots.data?.length}
      >
        <p>Η διαθεσιμότητα ελέγχεται ξανά κατά την αποθήκευση.</p>
      </DataState>
    </>
  );
}
function Reschedule({
  row,
  onClose,
}: {
  row: AppointmentWithRelations;
  onClose: () => void;
}) {
  return (
    <TaskForm
      label="Μεταφορά ραντεβού"
      onCancel={onClose}
      onSave={async (data) => {
        await api(`/api/appointments/${row.id}/reschedule`, "POST", {
          appointment_date: text(data, "appointment_date"),
          expected_updated_at: row.updated_at,
        });
        onClose();
      }}
    >
      <legend>Μεταφορά: {row.patient_name || "Ραντεβού"}</legend>
      <p>
        Τρέχουσα ώρα: {dateTime(row.appointment_date)} · {row.doctor?.full_name}
      </p>
      <SlotPicker doctorId={row.doctor_id} />
    </TaskForm>
  );
}
interface ExceptionRow {
  id: string;
  doctor_id: string | null;
  starts_at: string;
  ends_at: string;
  kind: string;
  note: string;
}
function Closures({ doctors }: { doctors: Doctor[] }) {
  const [page, setPage] = useState(0),
    task = useTask();
  const rows = useData<ExceptionRow[]>(
    `/api/admin/exceptions?limit=${PAGE_SIZE}&offset=${page * PAGE_SIZE}`,
  );
  return (
    <details className="workspace-section">
      <summary>Άδειες, αργίες & κλεισίματα</summary>
      <p>
        Μεταφέρετε ή ακυρώστε πρώτα τα ενεργά ραντεβού της περιόδου. Το κλείσιμο
        δεν ακυρώνει αυτόματα επισκέψεις.
      </p>
      <TaskForm
        label="Καταχώριση κλεισίματος"
        onSave={async (data, form) => {
          await api("/api/admin/exceptions", "POST", {
            doctor_id: text(data, "doctor_id") || null,
            kind: text(data, "kind"),
            starts_at: athensInput(text(data, "starts_at")),
            ends_at: athensInput(text(data, "ends_at")),
            note: text(data, "note"),
          });
          form.reset();
        }}
      >
        <div className="workspace-grid">
          <Field label="Πεδίο εφαρμογής">
            <select name="doctor_id">
              <option value="">Όλο το νοσοκομείο</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.full_name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Αιτία">
            <select name="kind">
              <option value="leave">Άδεια ιατρού</option>
              <option value="holiday">Αργία</option>
              <option value="closure">Κλείσιμο λειτουργίας</option>
            </select>
          </Field>
          <Field label="Από (ώρα Ελλάδας)">
            <input name="starts_at" type="datetime-local" required />
          </Field>
          <Field label="Έως (ώρα Ελλάδας)">
            <input name="ends_at" type="datetime-local" required />
          </Field>
        </div>
        <Field label="Υπηρεσιακή σημείωση (χωρίς προσωπικά δεδομένα)">
          <input name="note" maxLength={200} />
        </Field>
      </TaskForm>
      <DataState
        loading={rows.isPending}
        error={rows.error}
        empty={!rows.data?.length}
      >
        <Table
          label="Ενεργά κλεισίματα"
          headers={["Πεδίο", "Διάστημα", "Αιτία", "Ενέργεια"]}
        >
          {rows.data?.map((e) => (
            <tr key={e.id}>
              <td>
                {e.doctor_id
                  ? (doctors.find((d) => d.id === e.doctor_id)?.full_name ??
                    "Ιατρός")
                  : "Όλο το νοσοκομείο"}
              </td>
              <td>
                {dateTime(e.starts_at)} — {dateTime(e.ends_at)}
              </td>
              <td>
                {
                  (
                    {
                      leave: "Άδεια",
                      holiday: "Αργία",
                      closure: "Κλείσιμο",
                    } as Record<string, string>
                  )[e.kind]
                }
                <br />
                {e.note}
              </td>
              <td>
                <button
                  disabled={task.busy}
                  onClick={() =>
                    task.run(
                      () => api(`/api/admin/exceptions/${e.id}`, "DELETE", {}),
                      "Η διαθεσιμότητα άνοιξε ξανά.",
                    )
                  }
                >
                  Άρση κλεισίματος
                </button>
              </td>
            </tr>
          ))}
        </Table>
      </DataState>
      {task.feedback}
      <Pager page={page} setPage={setPage} length={rows.data?.length ?? 0} />
    </details>
  );
}
export function Calendar({ user }: { user: SessionUser }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const updateTime = () => setNow(Date.now());
    const interval = window.setInterval(updateTime, 30000);
    window.addEventListener("focus", updateTime);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", updateTime);
    };
  }, []);
  const [day, setDay] = useState(today),
    [mode, setMode] = useState("week"),
    [doctor, setDoctor] = useState(""),
    [page, setPage] = useState(0),
    [editing, setEditing] = useState<AppointmentWithRelations | null>(null),
    task = useTask();
  const weekOffset = (new Date(`${day}T12:00:00Z`).getUTCDay() + 6) % 7,
    start = mode === "week" ? addDays(day, -weekOffset) : day,
    end = addDays(start, mode === "week" ? 6 : 0);
  const query = useData<AppointmentWithRelations[]>(
    `/api/appointments?start=${start}&end=${end}&limit=${PAGE_SIZE}&offset=${page * PAGE_SIZE}${doctor ? `&doctor_id=${doctor}` : ""}`,
  );
  const doctors = useData<Doctor[]>(
    user.role === "admin"
      ? "/api/admin/doctors?limit=100"
      : "/api/catalog/doctors",
  );
  return (
    <div className={styles.page}>
      <header className={styles.heading}>
        <h1>Ημερολόγιο γραμματείας</h1>
        <p>{user.role === "doctor" ? "Τα δικά σας ραντεβού, μεταφορές και προσέλευση." : "Ραντεβού, μεταφορές και προσέλευση."}</p>
      </header>
      <ul className={styles.legend} aria-label="Υπόμνημα καταστάσεων ραντεβού">
        {calendarStatuses.map(({ status, Icon }) => <li key={status}><span className={styles.legendMark} data-status={status}><Icon size={15} aria-hidden="true" /></span>{statuses[status]}</li>)}
      </ul>
      <div className={styles.toolbar}>
        <Field label="Ημερομηνία">
          <input
            type="date"
            aria-label="Ημερομηνία"
            value={day}
            required
            onChange={(e) => {
              if (e.target.value) {
                setDay(e.target.value);
                setPage(0);
              }
            }}
          />
        </Field>
        <Field label="Προβολή">
          <select
            aria-label="Προβολή"
            value={mode}
            onChange={(e) => {
              setMode(e.target.value);
              setPage(0);
            }}
          >
            <option value="day">Ημέρα</option>
            <option value="week">Εβδομάδα</option>
          </select>
        </Field>
        {user.role === "admin" && (
          <Field label="Ιατρός">
            <select
              aria-label="Ιατρός"
              value={doctor}
              onChange={(e) => {
                setDoctor(e.target.value);
                setPage(0);
              }}
            >
              <option value="">Όλοι οι ιατροί</option>
              {doctors.data?.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.full_name}
                </option>
              ))}
            </select>
          </Field>
        )}
        <div className={styles.periodActions}>
          <button type="button" aria-label={mode === "week" ? "Προηγούμενη εβδομάδα" : "Προηγούμενη ημέρα"}
            onClick={() => {
              setDay(addDays(day, mode === "week" ? -7 : -1));
              setPage(0);
            }}
          >
            <ArrowLeft size={16} aria-hidden="true" /><span className={styles.periodLabel}>Προηγούμενη</span>
          </button>
          <button type="button" aria-label={mode === "week" ? "Επόμενη εβδομάδα" : "Επόμενη ημέρα"}
            onClick={() => {
              setDay(addDays(day, mode === "week" ? 7 : 1));
              setPage(0);
            }}
          >
            <span className={styles.periodLabel}>Επόμενη</span><ArrowRight size={16} aria-hidden="true" />
          </button>
          <button type="button" disabled={query.isFetching} onClick={() => query.refetch()}>
            <RefreshCw size={16} aria-hidden="true" /> Ανανέωση
          </button>
        </div>
      </div>
      <p className={styles.period}>
        <span>Ώρες Ελλάδας · {new Intl.DateTimeFormat("el-GR", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).formatRange(new Date(`${start}T12:00:00Z`), new Date(`${end}T12:00:00Z`))}</span>
        <span>{PAGE_SIZE} ανά σελίδα</span>
      </p>
      <DataState
        loading={query.isPending}
        error={query.error}
        empty={!query.data?.length}
      >
        <div className={`${styles.grid} ${mode === "week" ? styles.week : ""}`}>
          {Array.from({ length: mode === "week" ? 7 : 1 }, (_, n) => addDays(start, n)).map(date => {
            const appointments = (query.data ?? []).filter(a => new Intl.DateTimeFormat("en-CA", {
              timeZone: "Europe/Athens", year: "numeric", month: "2-digit", day: "2-digit",
            }).format(new Date(a.appointment_date)) === date);
            return <section key={date} className={styles.day} aria-label={date}>
              <header className={styles.dayHeading}>
                <h2>{new Intl.DateTimeFormat("el-GR", {
                  weekday: "short", day: "numeric", month: "short", timeZone: "UTC",
                }).format(new Date(`${date}T12:00:00Z`))}</h2>
                <span aria-label={`${appointments.length} ραντεβού σε αυτή τη σελίδα`}>{appointments.length}</span>
              </header>
              {appointments.length ? <ol className={styles.events}>
                {appointments.map(a => <li key={a.id}>
                  <CalendarAppointment row={a} manage={user.permissions.includes("appointment:manage")} task={task} onReschedule={setEditing} now={now}
                    rescheduleForm={editing?.id === a.id ? <Reschedule key={editing.id} row={editing} onClose={() => setEditing(null)} /> : undefined}
                  />
                </li>)}
              </ol> : <p className={styles.emptyDay}>Χωρίς εγγραφές στη σελίδα</p>}
            </section>;
          })}
        </div>
      </DataState>
      <Pager page={page} setPage={setPage} length={query.data?.length ?? 0} />
      {user.role === "admin" && <Closures doctors={doctors.data ?? []} />}
    </div>
  );
}
interface Notice {
  id: string;
  kind: string;
  entity_id: string;
  message: string;
  read_at: string | null;
  created_at: string;
}
export function Notifications() {
  const [page, setPage] = useState(0),
    [unread, setUnread] = useState(false),
    task = useTask();
  const query = useData<Notice[]>(
    `/api/notifications?limit=${PAGE_SIZE}&offset=${page * PAGE_SIZE}${unread ? "&unread=true" : ""}`,
  );
  return (
    <>
      <Heading
        title="Οι ειδοποιήσεις μου"
        description="Ενημερώσεις για ραντεβού, διαθέσιμα αποτελέσματα και προσφορές από τη λίστα αναμονής. Οι υπενθυμίσεις εμφανίζονται κατά την επίσκεψή σας στο Portal."
      />
      <div className="workspace-toolbar">
        <Field label="Εμφάνιση">
          <select
            value={String(unread)}
            onChange={(e) => {
              setUnread(e.target.value === "true");
              setPage(0);
            }}
          >
            <option value="false">Όλες</option>
            <option value="true">Μόνο μη αναγνωσμένες</option>
          </select>
        </Field>
        <button disabled={query.isFetching} onClick={() => query.refetch()}>
          Ανανέωση
        </button>
      </div>
      <DataState
        loading={query.isPending}
        error={query.error}
        empty={!query.data?.length}
      >
        <ul className="workspace-notices">
          {query.data?.map((n) => (
            <li key={n.id}>
              <p>
                <strong>{n.read_at ? "Ενημέρωση" : "Νέα ενημέρωση"}</strong> ·{" "}
                {dateTime(n.created_at)}
              </p>
              <p>{n.message}</p>
              <div className="workspace-actions">
                <Link
                  href={
                    n.kind === "result"
                      ? "/portal/results"
                      : n.kind === "waitlist"
                        ? "/portal/waitlist"
                        : "/portal/appointments"
                  }
                >
                  Προβολή
                </Link>
                {!n.read_at && (
                  <button
                    disabled={task.busy}
                    onClick={() =>
                      task.run(
                        () =>
                          api(`/api/notifications/${n.id}/read`, "POST", {}),
                        "Η ειδοποίηση σημειώθηκε ως αναγνωσμένη.",
                      )
                    }
                  >
                    Σημείωση ως αναγνωσμένη
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </DataState>
      {task.feedback}
      <Pager page={page} setPage={setPage} length={query.data?.length ?? 0} />
    </>
  );
}
interface WaitingRow {
  id: string;
  doctor_id: string;
  doctor_name: string;
  patient_name?: string;
  status: string;
  offered_at: string | null;
  expires_at: string | null;
  created_at: string;
}
const waitingLabels: Record<string, string> = {
  waiting: "Αναμονή",
  offered: "Προσφέρθηκε ώρα",
  booked: "Έγινε κράτηση",
  cancelled: "Ακυρώθηκε",
};
export function WaitingList({ user }: { user: SessionUser }) {
  const [page, setPage] = useState(0),
    [status, setStatus] = useState("waiting"),
    [offering, setOffering] = useState<WaitingRow | null>(null),
    task = useTask();
  const query = useData<WaitingRow[]>(
    `/api/waitlist?limit=${PAGE_SIZE}&offset=${page * PAGE_SIZE}${status ? `&status=${status}` : ""}`,
  );
  const doctors = useData<Doctor[]>("/api/catalog/doctors"),
    patient = user.role === "patient";
  return (
    <>
      <Heading
        title={patient ? "Η λίστα αναμονής μου" : "Λίστα αναμονής"}
        description="Η προσφορά ώρας δεν δεσμεύει ραντεβού. Η κράτηση ολοκληρώνεται μόνο μετά την αποδοχή του δικαιούχου και νέο έλεγχο διαθεσιμότητας."
      />
      {patient && (
        <details className="workspace-section">
          <summary>Νέο αίτημα αναμονής</summary>
          <TaskForm
            label="Εγγραφή στη λίστα αναμονής"
            onSave={async (data) => {
              await api("/api/waitlist", "POST", {
                doctor_id: text(data, "doctor_id"),
              });
              setStatus("waiting");
              setPage(0);
            }}
          >
            <Field label="Ιατρός">
              <select name="doctor_id" required defaultValue="">
                <option value="">Επιλέξτε ιατρό</option>
                {doctors.data?.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.full_name} · {d.specialty}
                  </option>
                ))}
              </select>
            </Field>
            <DataState loading={doctors.isPending} error={doctors.error}>
              <p>Ένα ενεργό αίτημα ανά ιατρό.</p>
            </DataState>
          </TaskForm>
        </details>
      )}
      <div className="workspace-toolbar">
        <Field label="Κατάσταση">
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(0);
            }}
          >
            <option value="">Όλες</option>
            {Object.entries(waitingLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <button disabled={query.isFetching} onClick={() => query.refetch()}>
          Ανανέωση
        </button>
      </div>
      {offering && (
        <TaskForm
          label="Προσφορά ώρας για 48 ώρες"
          onCancel={() => setOffering(null)}
          onSave={async (data) => {
            await api(`/api/waitlist/${offering.id}`, "POST", {
              action: "offer",
              appointment_date: text(data, "appointment_date"),
            });
            setOffering(null);
          }}
        >
          <legend>Προσφορά: {offering.patient_name}</legend>
          <SlotPicker doctorId={offering.doctor_id} />
          <p>
            Η προσφορά λήγει σε 48 ώρες ή μία ώρα πριν το ραντεβού, όποιο έρθει
            πρώτο.
          </p>
        </TaskForm>
      )}
      <DataState
        loading={query.isPending}
        error={query.error}
        empty={!query.data?.length}
      >
        <Table
          label="Αιτήματα αναμονής"
          headers={[
            ...(patient ? [] : ["Δικαιούχος"]),
            "Ιατρός",
            "Κατάσταση",
            "Προσφορά",
            "Ενέργειες",
          ]}
        >
          {query.data?.map((w) => (
            <tr key={w.id}>
              {!patient && <td>{w.patient_name}</td>}
              <td>{w.doctor_name}</td>
              <td>{waitingLabels[w.status]}</td>
              <td>
                {w.offered_at
                  ? dateTime(w.offered_at)
                  : "Δεν έχει προσφερθεί ώρα"}
                {w.expires_at && (
                  <p>
                    {new Date(w.expires_at) < new Date()
                      ? "Έληξε: "
                      : "Αποδοχή έως: "}
                    {dateTime(w.expires_at)}
                  </p>
                )}
              </td>
              <td>
                <div className="workspace-actions">
                  {!patient && ["waiting", "offered"].includes(w.status) && (
                    <button disabled={task.busy} onClick={() => setOffering(w)}>
                      Προσφορά ώρας
                    </button>
                  )}
                  {patient && w.status === "offered" && (
                    <button
                      disabled={
                        task.busy ||
                        !w.expires_at ||
                        new Date(w.expires_at) <= new Date()
                      }
                      onClick={() =>
                        task.run(
                          () =>
                            api(`/api/waitlist/${w.id}`, "POST", {
                              action: "accept",
                            }),
                          "Το ραντεβού κρατήθηκε. Δείτε το στα ραντεβού σας.",
                        )
                      }
                    >
                      Αποδοχή & κράτηση
                    </button>
                  )}
                  {["waiting", "offered"].includes(w.status) && (
                    <button
                      disabled={task.busy}
                      onClick={() =>
                        task.run(
                          () =>
                            api(`/api/waitlist/${w.id}`, "POST", {
                              action: "cancel",
                            }),
                          "Το αίτημα αναμονής ακυρώθηκε.",
                        )
                      }
                    >
                      Ακύρωση αιτήματος
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </Table>
      </DataState>
      {task.feedback}
      <Pager page={page} setPage={setPage} length={query.data?.length ?? 0} />
    </>
  );
}
interface ReportData {
  start: string;
  end: string;
  scope: string;
  rows: {
    department_id: string;
    department: string;
    status: string;
    attendance: string;
    count: number;
  }[];
  daily: { date: string; count: number }[];
}
function csvCell(value: string | number) {
  let s = String(value);
  if (/^[=+@\-\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replaceAll('"', '""')}"`;
}
export function Reports() {
  const [start, setStart] = useState(() => `${today().slice(0, 7)}-01`),
    [end, setEnd] = useState(today),
    [department, setDepartment] = useState("");
  const query = useData<ReportData>(
      `/api/admin/reports?start=${start}&end=${end}${department ? `&department_id=${department}` : ""}`,
    ),
    departments = useData<Department[]>("/api/catalog/departments");
  function download() {
    if (!query.data) return;
    const rows = [
      ["Τμήμα", "Κατάσταση", "Παρουσία", "Πλήθος"],
      ...query.data.rows.map((r) => [
        r.department,
        r.status,
        attendanceLabels[r.attendance],
        r.count,
      ]),
    ];
    const url = URL.createObjectURL(
      new Blob(
        ["\uFEFF", rows.map((r) => r.map(csvCell).join(",")).join("\r\n")],
        { type: "text/csv;charset=utf-8" },
      ),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `nnk-report-${start}-${end}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <>
      <Heading
        title="Αναφορές λειτουργίας"
        description="Συγκεντρωτικά στοιχεία ραντεβού ανά τμήμα, κατάσταση, προσέλευση και ημέρα. Οι ιατροί λαμβάνουν μόνο τα δικά τους στοιχεία."
      />
      <div className="workspace-toolbar">
        <Field label="Από">
          <input
            type="date"
            value={start}
            max={end}
            onChange={(e) => {
              if (e.target.value) setStart(e.target.value);
            }}
          />
        </Field>
        <Field label="Έως">
          <input
            type="date"
            value={end}
            min={start}
            onChange={(e) => {
              if (e.target.value) setEnd(e.target.value);
            }}
          />
        </Field>
        <Field label="Τμήμα">
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
          >
            <option value="">Όλα τα επιτρεπόμενα τμήματα</option>
            {departments.data?.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </Field>
        <button disabled={query.isFetching} onClick={() => query.refetch()}>
          Ανανέωση
        </button>
        <button disabled={!query.data || query.isFetching} onClick={download}>
          Εξαγωγή συγκεντρωτικού CSV
        </button>
      </div>
      <DataState
        loading={query.isPending}
        error={query.error}
        empty={!query.data?.rows.length}
      >
        <p>
          Σύνολο περιόδου:{" "}
          {query.data?.rows.reduce((total, r) => total + r.count, 0)} ραντεβού.
          Περιλαμβάνονται και ακυρώσεις.
        </p>
        <Table
          label="Στοιχεία ανά τμήμα"
          headers={["Τμήμα", "Κατάσταση", "Παρουσία", "Πλήθος"]}
        >
          {query.data?.rows.map((r, i) => (
            <tr key={i}>
              <td>{r.department}</td>
              <td>
                <Badge status={r.status} />
              </td>
              <td>{attendanceLabels[r.attendance]}</td>
              <td>{r.count}</td>
            </tr>
          ))}
        </Table>
        <details className="workspace-section">
          <summary>Κατανομή ανά ημέρα</summary>
          <Table label="Ημερήσια πλήθη" headers={["Ημερομηνία", "Ραντεβού"]}>
            {query.data?.daily.map((r) => (
              <tr key={r.date}>
                <td>{r.date}</td>
                <td>{r.count}</td>
              </tr>
            ))}
          </Table>
        </details>
      </DataState>
    </>
  );
}

interface BackupState {
  retention_days: number;
  last_backup: { created_at: string; bytes: number; files: number } | null;
  last_restore: { verified_at: string; passed: boolean } | null;
}
export function Backups() {
  const query = useData<BackupState>("/api/admin/backup-status");
  return (
    <>
      <Heading
        title="Αντίγραφα ασφαλείας"
        description="Κρυπτογραφημένα αντίγραφα της τοπικής βάσης και των αρχείων, με επαλήθευση επαναφοράς σε ξεχωριστή βάση δοκιμής."
      />
      <div className="workspace-toolbar">
        <button disabled={query.isFetching} onClick={() => query.refetch()}>
          Ανανέωση κατάστασης
        </button>
      </div>
      <DataState loading={query.isPending} error={query.error}>
        <dl className="workspace-details">
          <div>
            <dt>Τελευταίο κρυπτογραφημένο αντίγραφο</dt>
            <dd>
              {query.data?.last_backup
                ? `${dateTime(query.data.last_backup.created_at)} · ${Math.ceil(query.data.last_backup.bytes / 1024)} KiB · ${query.data.last_backup.files} αρχεία`
                : "Δεν έχει δημιουργηθεί αντίγραφο"}
            </dd>
          </div>
          <div>
            <dt>Δοκιμή επαναφοράς</dt>
            <dd>
              {query.data?.last_restore
                ? `${query.data.last_restore.passed ? "Επιτυχής" : "Απέτυχε"} · ${dateTime(query.data.last_restore.verified_at)}`
                : "Δεν έχει επαληθευτεί επαναφορά"}
            </dd>
          </div>
          <div>
            <dt>Πολιτική διατήρησης</dt>
            <dd>
              {query.data?.retention_days} ημέρες, με τουλάχιστον δύο αντίγραφα
            </dd>
          </div>
        </dl>
      </DataState>
      <section className="workspace-section">
        <h2>Ενέργειες στον υπολογιστή NNK</h2>
        <p>
          Εκτελέστε το <code>Backup-NNK.cmd</code> από τον φάκελο του NNK για
          νέο αντίγραφο. Το <code>Verify-NNK-Backup.cmd</code> επαναφέρει το πιο
          πρόσφατο σε προσωρινή βάση, ελέγχει τα δεδομένα και τα αρχεία, και
          καθαρίζει τη δοκιμή.
        </p>
        <p>
          Ο λογαριασμός της ιστοσελίδας δεν έχει πρόσβαση στη δημιουργία ή
          επαναφορά της βάσης. Το κλειδί αποκρυπτογράφησης φυλάσσεται χωριστά
          από τα αντίγραφα και πρέπει να αντιγραφεί με ασφαλή διαδικασία σε
          δεύτερο μέσο από τον υπεύθυνο του συστήματος.
        </p>
        <p>
          Δεν έχει ενεργοποιηθεί προγραμματισμένη εκτέλεση. Η διατήρηση παλαιών
          αντιγράφων εφαρμόζεται σε κάθε νέα δημιουργία.
        </p>
      </section>
    </>
  );
}
