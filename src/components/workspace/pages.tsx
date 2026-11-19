"use client";

import Link from "next/link";
import { useState } from "react";
import { PatientOverview } from "./patient-overview";
import { StaffOverview, type OverviewData } from "./staff-overview";
import type {
  AppointmentWithRelations,
  Profile,
  TestResult,
} from "@/types/database";
import {
  api,
  Badge,
  DataState,
  dateTime,
  downloadPdf,
  Field,
  Heading,
  PAGE_SIZE,
  Pager,
  statuses,
  Table,
  TaskForm,
  text,
  useData,
  useTask,
  type SessionUser,
} from "./shared";

interface Patient {
  id: string;
  full_name: string;
  phone: string | null;
}
interface Assignment {
  doctor_id: string;
  patient_id: string;
  active: boolean;
}
interface DoctorOption {
  id: string;
  full_name: string;
}

export function Overview({ user }: { user: SessionUser }) {
  const query = useData<OverviewData>("/api/workspace/overview");
  const props = {data: query.data, loading: query.isPending, error: query.error, refreshing: query.isFetching, onRefresh: () => void query.refetch()};
  return user.role === "patient" ? <PatientOverview {...props} /> : <StaffOverview user={user} {...props} />;
}

export function Appointments({
  user,
  history = false,
}: {
  user: SessionUser;
  history?: boolean;
}) {
  const patient = user.role === "patient",
    [page, setPage] = useState(0),
    [status, setStatus] = useState(""),
    [date, setDate] = useState(""),
    [period, setPeriod] = useState(history ? "history" : "upcoming"),
    [editing, setEditing] = useState<AppointmentWithRelations | null>(null);
  const params = new URLSearchParams({
    limit: String(PAGE_SIZE),
    offset: String(page * PAGE_SIZE),
    ...(period ? { period } : {}),
    ...(status ? { status } : {}),
    ...(date ? { date } : {}),
  });
  const query = useData<AppointmentWithRelations[]>(
    `/api/appointments?${params}`,
  );
  const now = query.dataUpdatedAt;
  const canManage = patient
    ? user.permissions.includes("appointment:cancel")
    : user.permissions.includes("appointment:manage");
  return (
    <>
      <Heading
        title={
          history
            ? "Ιστορικό επισκέψεων"
            : patient
              ? "Τα ραντεβού μου"
              : "Διαχείριση ραντεβού"
        }
        description={
          history
            ? "Παλαιότερες, ολοκληρωμένες και ακυρωμένες επισκέψεις."
            : "Ημερομηνίες και ώρες Ελλάδας. Επιλέξτε ένα ραντεβού για τις διαθέσιμες ενέργειες."
        }
      />
      <div className="workspace-toolbar">
        <Field label="Περίοδος">
          <select
            value={period}
            onChange={(e) => {
              setPeriod(e.target.value);
              setPage(0);
            }}
          >
            <option value="upcoming">Προσεχή ενεργά</option>
            <option value="history">Ιστορικό / ακυρώσεις</option>
            <option value="">Όλα</option>
          </select>
        </Field>
        <Field label="Κατάσταση">
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(0);
            }}
          >
            <option value="">Όλες</option>
            {Object.entries(statuses).map(([v, label]) => (
              <option key={v} value={v}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Ημερομηνία">
          <input
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setPage(0);
            }}
          />
        </Field>
        <button disabled={query.isFetching} onClick={() => query.refetch()}>
          Ανανέωση
        </button>
        {patient && (
          <Link href="/portal/book" className="workspace-link-button">
            Νέο ραντεβού
          </Link>
        )}
      </div>
      {editing && (
        <TaskForm
          key={editing.id}
          onCancel={() => setEditing(null)}
          label={patient ? "Επιβεβαίωση ακύρωσης" : "Αποθήκευση αλλαγής"}
          onSave={async (data) => {
            await api(`/api/appointments/${editing.id}`, "PATCH", {
              status: patient ? "cancelled" : text(data, "status"),
              ...(!patient ? { staff_notes: text(data, "staff_notes") } : {}),
            });
            setEditing(null);
          }}
        >
          <legend>
            {dateTime(editing.appointment_date)} · {editing.doctor?.full_name}
          </legend>
          {patient ? (
            <p>
              Με την επιβεβαίωση, η ώρα θα απελευθερωθεί για άλλον δικαιούχο.
            </p>
          ) : (
            <>
              <Field label="Νέα κατάσταση">
                <select
                  name="status"
                  defaultValue={
                    editing.status === "pending" ? "confirmed" : "cancelled"
                  }
                >
                  {editing.status === "pending" && (
                    <option value="confirmed">Επιβεβαίωση</option>
                  )}
                  <option value="cancelled">Ακύρωση</option>
                  {editing.status === "confirmed" &&
                    new Date(editing.appointment_date).getTime() <= now && (
                      <option value="completed">Ολοκλήρωση επίσκεψης</option>
                    )}
                </select>
              </Field>
              <Field label="Εσωτερικό σημείωμα προσωπικού">
                <textarea
                  name="staff_notes"
                  maxLength={2000}
                  rows={3}
                  defaultValue={editing.staff_notes ?? ""}
                />
              </Field>
            </>
          )}
        </TaskForm>
      )}
      <DataState
        loading={query.isPending}
        error={query.error}
        empty={!query.data?.length}
      >
        <Table
          label="Λίστα ραντεβού"
          headers={[
            "Ημερομηνία / ώρα",
            ...(patient ? [] : ["Ασθενής"]),
            "Ιατρός / τμήμα",
            "Κατάσταση",
            "Σημειώσεις",
            "Ενέργειες",
          ]}
        >
          {query.data?.map((row) => (
            <tr key={row.id}>
              <td>{dateTime(row.appointment_date)}</td>
              {!patient && (
                <td>
                  {row.patient_name || "Ασθενής χωρίς ενεργή ανάθεση"}
                  <small>{row.patient_id}</small>
                </td>
              )}
              <td>
                {row.doctor?.full_name}
                <small>{row.department?.name}</small>
              </td>
              <td>
                <Badge status={row.status} />
              </td>
              <td>
                {row.notes || "—"}
                {!patient && row.staff_notes && (
                  <small>Εσωτερικό: {row.staff_notes}</small>
                )}
              </td>
              <td>
                {canManage &&
                ["pending", "confirmed"].includes(row.status) &&
                (!patient || new Date(row.appointment_date).getTime() > now) ? (
                  <button onClick={() => setEditing(row)}>
                    {patient ? "Ακύρωση" : "Διαχείριση"}
                  </button>
                ) : (
                  "—"
                )}
              </td>
            </tr>
          ))}
        </Table>
      </DataState>
      <Pager page={page} setPage={setPage} length={query.data?.length ?? 0} />
    </>
  );
}

export function PatientPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (id: string) => void;
}) {
  const [q, setQ] = useState(""),
    [page, setPage] = useState(0);
  const query = useData<Patient[]>(
    `/api/admin/patients?limit=${PAGE_SIZE}&offset=${page * PAGE_SIZE}&q=${encodeURIComponent(q)}`,
  );
  return (
    <>
      <Field label="Αναζήτηση ασθενούς">
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(0);
          }}
          placeholder="Ονοματεπώνυμο"
        />
      </Field>
      <Field label="Ασθενής">
        <select
          required
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="">Επιλέξτε ασθενή</option>
          {value && !query.data?.some((p) => p.id === value) && (
            <option value={value}>{value}</option>
          )}
          {query.data?.map((p) => (
            <option key={p.id} value={p.id}>
              {p.full_name} · {p.id.slice(0, 8)}
            </option>
          ))}
        </select>
      </Field>
      {query.error && (
        <p role="alert" className="workspace-error">
          {query.error.message}
        </p>
      )}
      <Pager page={page} setPage={setPage} length={query.data?.length ?? 0} />
    </>
  );
}

export function Results({ user }: { user: SessionUser }) {
  const patient = user.role === "patient",
    [page, setPage] = useState(0),
    [release, setRelease] = useState(""),
    [patientId, setPatientId] = useState(""),
    [upload, setUpload] = useState(false),
    task = useTask();
  const query = useData<TestResult[]>(
    `/api/results?limit=${PAGE_SIZE}&offset=${page * PAGE_SIZE}${release ? `&release=${release}` : ""}${patientId ? `&patient_id=${patientId}` : ""}`,
  );
  async function uploadFile(data: FormData) {
    const file = data.get("file");
    if (!(file instanceof File) || file.size > 5 * 1024 * 1024 || !file.size)
      throw new Error("Επιλέξτε PDF έως 5 MiB.");
    const bytes = new Uint8Array(await file.arrayBuffer());
    let binary = "";
    for (let i = 0; i < bytes.length; i += 8192)
      binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
    await api("/api/results", "POST", {
      patient_id: patientId,
      title: text(data, "title"),
      file_base64: btoa(binary),
    });
    setUpload(false);
  }
  return (
    <>
      <Heading
        title="Αποτελέσματα εξετάσεων"
        description={
          patient
            ? "Εδώ εμφανίζονται μόνο τα αποτελέσματα που έχουν εκδοθεί για εσάς. Κατεβάστε τα ως ιδιωτικά αρχεία PDF."
            : "Ανεβάστε PDF και εκδώστε τα στον δικαιούχο μετά τον έλεγχο. Τα νέα αρχεία αποθηκεύονται αρχικά χωρίς έκδοση."
        }
      />
      <div className="workspace-toolbar">
        {!patient && (
          <Field label="Έκδοση">
            <select
              value={release}
              onChange={(e) => {
                setRelease(e.target.value);
                setPage(0);
              }}
            >
              <option value="">Όλα</option>
              <option value="pending">Προς έκδοση</option>
              <option value="released">Εκδοθέντα</option>
            </select>
          </Field>
        )}
        <button disabled={query.isFetching} onClick={() => query.refetch()}>
          Ανανέωση
        </button>
        {user.permissions.includes("result:write") && (
          <button
            className="workspace-primary"
            onClick={() => setUpload(!upload)}
          >
            Ανέβασμα αποτελέσματος
          </button>
        )}
      </div>
      {!patient && (
        <details className="workspace-detail">
          <summary>Φίλτρο ασθενούς</summary>
          <PatientPicker
            value={patientId}
            onChange={(id) => {
              setPatientId(id);
              setPage(0);
            }}
          />
          <button
            onClick={() => {
              setPatientId("");
              setPage(0);
            }}
          >
            Όλοι οι προσβάσιμοι ασθενείς
          </button>
        </details>
      )}
      {upload && (
        <TaskForm
          label="Αποθήκευση ιδιωτικού PDF"
          onCancel={() => setUpload(false)}
          onSave={uploadFile}
        >
          <legend>Νέο αποτέλεσμα</legend>
          <PatientPicker value={patientId} onChange={setPatientId} />
          <Field label="Τίτλος εξέτασης">
            <input required name="title" maxLength={200} />
          </Field>
          <Field label="Αρχείο PDF (έως 5 MiB)">
            <input
              required
              name="file"
              type="file"
              accept="application/pdf,.pdf"
            />
          </Field>
          <p>Ο ασθενής θα δει το αρχείο μόνο όταν επιλέξετε Έκδοση.</p>
        </TaskForm>
      )}
      {task.feedback}
      <DataState
        loading={query.isPending}
        error={query.error}
        empty={!query.data?.length}
      >
        <Table
          label="Αποτελέσματα εξετάσεων"
          headers={[
            "Εξέταση",
            ...(!patient ? ["Ασθενής"] : []),
            "Καταχώριση",
            "Έκδοση",
            "Ενέργειες",
          ]}
        >
          {query.data?.map((row) => (
            <tr key={row.id}>
              <td>{row.title}</td>
              {!patient && (
                <td>
                  {row.patient_name || "Ασθενής"}
                  <small>{row.patient_id}</small>
                </td>
              )}
              <td>{dateTime(row.ordered_at)}</td>
              <td>
                {row.released_at ? dateTime(row.released_at) : "Προς έκδοση"}
              </td>
              <td>
                <div className="workspace-actions">
                  <button
                    disabled={task.busy}
                    onClick={() =>
                      task.run(
                        () => downloadPdf(row.id),
                        "Το αρχείο στάλθηκε στις λήψεις σας.",
                      )
                    }
                  >
                    Λήψη PDF
                  </button>
                  {!row.released_at &&
                    user.permissions.includes("result:write") && (
                      <button
                        disabled={task.busy}
                        onClick={() =>
                          task.run(
                            () =>
                              api(`/api/results/${row.id}/release`, "POST", {}),
                            "Το αποτέλεσμα εκδόθηκε στον δικαιούχο.",
                          )
                        }
                      >
                        Έκδοση στον ασθενή
                      </button>
                    )}
                </div>
              </td>
            </tr>
          ))}
        </Table>
      </DataState>
      <Pager page={page} setPage={setPage} length={query.data?.length ?? 0} />
    </>
  );
}

export function PatientProfile() {
  const query = useData<Profile>("/api/profiles/me");
  return (
    <>
      <Heading
        title="Το προφίλ μου"
        description="Ενημερώστε τα στοιχεία επικοινωνίας και τα στοιχεία δικαιούχου."
      />
      <DataState loading={query.isPending} error={query.error}>
        {query.data && (
          <TaskForm
            key={query.data.id}
            onSave={async (data) => {
              await api("/api/profiles/me", "PATCH", {
                full_name: text(data, "full_name"),
                phone: text(data, "phone") || null,
                amka: text(data, "amka") || null,
                dob: text(data, "dob") || null,
                rank_or_status: text(data, "rank_or_status") || null,
              });
            }}
          >
            <Field label="Ονοματεπώνυμο">
              <input
                required
                name="full_name"
                minLength={2}
                maxLength={160}
                defaultValue={query.data.full_name}
              />
            </Field>
            <div className="workspace-grid">
              <Field label="Τηλέφωνο">
                <input
                  name="phone"
                  type="tel"
                  maxLength={25}
                  defaultValue={query.data.phone ?? ""}
                />
              </Field>
              <Field label="ΑΜΚΑ">
                <input
                  name="amka"
                  inputMode="numeric"
                  pattern="[0-9]{11}"
                  maxLength={11}
                  defaultValue={query.data.amka ?? ""}
                />
              </Field>
              <Field label="Ημερομηνία γέννησης">
                <input
                  name="dob"
                  type="date"
                  max={new Date().toISOString().slice(0, 10)}
                  defaultValue={query.data.dob?.slice(0, 10) ?? ""}
                />
              </Field>
              <Field label="Βαθμός / ιδιότητα">
                <input
                  name="rank_or_status"
                  maxLength={100}
                  defaultValue={query.data.rank_or_status ?? ""}
                />
              </Field>
            </div>
          </TaskForm>
        )}
      </DataState>
      <button disabled={query.isFetching} onClick={() => query.refetch()}>
        Ανανέωση
      </button>
    </>
  );
}

function PatientDetail({
  id,
  user,
  onClose,
}: {
  id: string;
  user: SessionUser;
  onClose: () => void;
}) {
  const profile = useData<Profile>(`/api/profiles/${id}`),
    assignments = useData<Assignment[]>(
      `/api/admin/assignments?patient_id=${id}&limit=100`,
    ),
    [doctor, setDoctor] = useState(""),
    [doctorQ, setDoctorQ] = useState(""),
    task = useTask();
  const doctors = useData<DoctorOption[]>(
    user.permissions.includes("assignment:manage")
      ? `/api/admin/doctors?limit=100&q=${encodeURIComponent(doctorQ)}`
      : "/api/catalog/doctors",
  );
  return (
    <section className="workspace-detail">
      <div className="workspace-toolbar">
        <h2>Στοιχεία ασθενούς</h2>
        <button onClick={onClose}>Κλείσιμο</button>
      </div>
      <DataState loading={profile.isPending} error={profile.error}>
        {profile.data && (
          <dl>
            <dt>Ονοματεπώνυμο</dt>
            <dd>{profile.data.full_name}</dd>
            <dt>Τηλέφωνο</dt>
            <dd>{profile.data.phone || "—"}</dd>
            <dt>ΑΜΚΑ</dt>
            <dd>{profile.data.amka || "—"}</dd>
            <dt>Ημερομηνία γέννησης</dt>
            <dd>{profile.data.dob?.slice(0, 10) || "—"}</dd>
            <dt>Ιδιότητα</dt>
            <dd>{profile.data.rank_or_status || "—"}</dd>
          </dl>
        )}
      </DataState>
      {user.permissions.includes("assignment:manage") && (
        <TaskForm
          label="Ενεργοποίηση ανάθεσης"
          onSave={async () => {
            await api("/api/admin/assignments", "POST", {
              patient_id: id,
              doctor_id: doctor,
              active: true,
            });
          }}
        >
          <legend>Ανάθεση σε ιατρό</legend>
          <Field label="Αναζήτηση ιατρού">
            <input
              value={doctorQ}
              onChange={(e) => setDoctorQ(e.target.value)}
            />
          </Field>
          <Field label="Ιατρός">
            <select
              required
              value={doctor}
              onChange={(e) => setDoctor(e.target.value)}
            >
              <option value="">Επιλέξτε</option>
              {doctors.data?.map((d) => (
                <option value={d.id} key={d.id}>
                  {d.full_name}
                </option>
              ))}
            </select>
          </Field>
          <p>
            Η ενεργή ανάθεση παρέχει πρόσβαση στο προφίλ και στα αποτελέσματα
            του συγκεκριμένου ασθενούς.
          </p>
        </TaskForm>
      )}
      <h2>Ενεργές αναθέσεις</h2>
      <DataState
        loading={assignments.isPending}
        error={assignments.error}
        empty={!assignments.data?.some((a) => a.active)}
      >
        <ul>
          {assignments.data
            ?.filter((a) => a.active)
            .map((a) => (
              <li key={a.doctor_id} className="workspace-actions">
                <span>
                  {doctors.data?.find((d) => d.id === a.doctor_id)?.full_name ??
                    a.doctor_id}
                </span>
                {user.permissions.includes("assignment:manage") && (
                  <button
                    className="workspace-danger"
                    disabled={task.busy}
                    onClick={() =>
                      task.run(
                        () =>
                          api("/api/admin/assignments", "POST", {
                            patient_id: id,
                            doctor_id: a.doctor_id,
                            active: false,
                          }),
                        "Η πρόσβαση του ιατρού ανακλήθηκε.",
                      )
                    }
                  >
                    Ανάκληση ανάθεσης
                  </button>
                )}
              </li>
            ))}
        </ul>
      </DataState>
      {task.feedback}
    </section>
  );
}

export function Patients({ user }: { user: SessionUser }) {
  const [q, setQ] = useState(""),
    [page, setPage] = useState(0),
    [selected, setSelected] = useState("");
  const query = useData<Patient[]>(
    `/api/admin/patients?limit=${PAGE_SIZE}&offset=${page * PAGE_SIZE}&q=${encodeURIComponent(q)}`,
  );
  return (
    <>
      <Heading
        title="Ασθενείς & αναθέσεις"
        description={
          user.role === "doctor"
            ? "Πρόσβαση μόνο στους ασθενείς που σας έχουν ανατεθεί ενεργά."
            : "Βρείτε δικαιούχους και ορίστε ποιος ιατρός έχει πρόσβαση στον φάκελό τους."
        }
      />
      <div className="workspace-toolbar">
        <Field label="Αναζήτηση ονοματεπώνυμου">
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
          />
        </Field>
        <button disabled={query.isFetching} onClick={() => query.refetch()}>
          Ανανέωση
        </button>
      </div>
      {selected && (
        <PatientDetail
          key={selected}
          id={selected}
          user={user}
          onClose={() => setSelected("")}
        />
      )}
      <DataState
        loading={query.isPending}
        error={query.error}
        empty={!query.data?.length}
      >
        <Table
          label="Ασθενείς"
          headers={["Ονοματεπώνυμο", "Τηλέφωνο", "Ενέργεια"]}
        >
          {query.data?.map((p) => (
            <tr key={p.id}>
              <td>
                {p.full_name}
                <small>{p.id}</small>
              </td>
              <td>{p.phone || "—"}</td>
              <td>
                <button onClick={() => setSelected(p.id)}>
                  Προβολή φακέλου
                </button>
              </td>
            </tr>
          ))}
        </Table>
      </DataState>
      <Pager page={page} setPage={setPage} length={query.data?.length ?? 0} />
    </>
  );
}
