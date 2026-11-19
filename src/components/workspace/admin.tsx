"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Plus, RefreshCw } from "lucide-react";
import Image from "next/image";
import { ContentHistory, MediaPicker, uploadPostImage, type PendingPostImage } from "./cms";
import type {
  Announcement,
  Department,
  Doctor,
  DoctorSchedule,
} from "@/types/database";
import {
  api,
  DataState,
  dateTime,
  Field,
  Heading,
  kinds,
  PAGE_SIZE,
  permissionLabels,
  Pager,
  roles,
  Table,
  TaskForm,
  text,
  useData,
  useUnsavedChanges,
  type SessionUser,
} from "./shared";

interface Account {
  id: string;
  email: string;
  full_name: string;
  role: string;
  enabled: boolean;
  created_at: string;
}
interface Audit {
  id: string;
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  created_at: string;
}
type ScheduleRow = Pick<
  DoctorSchedule,
  "weekday" | "start_time" | "end_time" | "slot_minutes"
>;
const weekdays = [
  "Κυριακή",
  "Δευτέρα",
  "Τρίτη",
  "Τετάρτη",
  "Πέμπτη",
  "Παρασκευή",
  "Σάββατο",
];

function DoctorEditor({
  doctor,
  onClose,
}: {
  doctor: Doctor | null;
  onClose: () => void;
}) {
  const [accountSearch, setAccountSearch] = useState("");
  const accounts = useData<Account[]>(
      `/api/admin/accounts?role=doctor&limit=100&q=${encodeURIComponent(accountSearch)}`,
    ),
    departments = useData<Department[]>("/api/catalog/departments");
  return (
    <TaskForm
      label={doctor ? "Αποθήκευση ιατρού" : "Δημιουργία ιατρού"}
      onCancel={onClose}
      onSave={async (data) => {
        const payload = {
          full_name: text(data, "full_name"),
          specialty: text(data, "specialty"),
          department_id: text(data, "department_id"),
          bio: text(data, "bio"),
          rank_title: text(data, "rank_title") || null,
          is_published: data.get("is_published") === "on",
          ...(text(data, "user_id") ? { user_id: text(data, "user_id") } : {}),
        };
        await api(
          doctor ? `/api/admin/doctors/${doctor.id}` : "/api/admin/doctors",
          doctor ? "PATCH" : "POST",
          payload,
        );
        onClose();
      }}
    >
      <legend>{doctor ? "Στοιχεία ιατρού" : "Νέος ιατρός"}</legend>
      <div className="workspace-grid">
        <Field label="Ονοματεπώνυμο">
          <input
            required
            name="full_name"
            minLength={2}
            maxLength={160}
            defaultValue={doctor?.full_name}
          />
        </Field>
        <Field label="Ειδικότητα">
          <input
            required
            name="specialty"
            minLength={2}
            maxLength={160}
            defaultValue={doctor?.specialty}
          />
        </Field>
        <Field label="Τμήμα">
          <select
            name="department_id"
            required
            defaultValue={doctor?.department_id ?? ""}
          >
            <option value="">Επιλέξτε τμήμα</option>
            {departments.data?.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Βαθμός / τίτλος">
          <input
            name="rank_title"
            maxLength={100}
            defaultValue={doctor?.rank_title ?? ""}
          />
        </Field>
      </div>
      <Field label="Βιογραφικό">
        <textarea
          name="bio"
          rows={4}
          maxLength={4000}
          defaultValue={doctor?.bio}
        />
      </Field>
      <Field label="Αναζήτηση λογαριασμού ιατρού">
        <input
          value={accountSearch}
          onChange={(e) => setAccountSearch(e.target.value)}
          placeholder="Email ή όνομα"
        />
      </Field>
      <Field label="Σύνδεση με λογαριασμό ιατρού">
        <select
          required={!doctor}
          name="user_id"
          defaultValue={doctor?.user_id ?? ""}
        >
          <option value="">
            {doctor ? "Διατήρηση σύνδεσης" : "Επιλέξτε ενεργό λογαριασμό"}
          </option>
          {doctor?.user_id &&
            !accounts.data?.some((a) => a.id === doctor.user_id) && (
              <option value={doctor.user_id}>{doctor.user_id}</option>
            )}
          {accounts.data
            ?.filter((a) => a.enabled)
            .map((a) => (
              <option key={a.id} value={a.id}>
                {a.full_name} · {a.email}
              </option>
            ))}
        </select>
      </Field>
      {accounts.error && (
        <p className="workspace-error" role="alert">
          {accounts.error.message}
        </p>
      )}
      {departments.error && (
        <p className="workspace-error" role="alert">
          {departments.error.message}
        </p>
      )}
      <p>
        Δημιουργήστε πρώτα λογαριασμό με ρόλο Ιατρός από τη διαχείριση
        λογαριασμών. Η σύνδεση καθορίζει ποιος βλέπει τα ραντεβού αυτού του
        ιατρού.
      </p>
      <Field label="Δημόσια εμφάνιση">
        <input
          name="is_published"
          type="checkbox"
          defaultChecked={doctor?.is_published ?? false}
        />
      </Field>
    </TaskForm>
  );
}

function ScheduleEditor({
  doctor,
  onClose,
}: {
  doctor: Doctor;
  onClose: () => void;
}) {
  const query = useData<DoctorSchedule[]>(
    `/api/admin/doctors/${doctor.id}/schedules`,
  );
  return (
    <DataState loading={query.isPending} error={query.error}>
      {query.data && (
        <ScheduleForm
          key={doctor.id}
          doctor={doctor}
          initial={query.data}
          onClose={onClose}
        />
      )}
    </DataState>
  );
}
function ScheduleForm({
  doctor,
  initial,
  onClose,
}: {
  doctor: Doctor;
  initial: DoctorSchedule[];
  onClose: () => void;
}) {
  const [rows, setRows] = useState<ScheduleRow[]>(
    initial.map((s) => ({
      ...s,
      start_time: s.start_time.slice(0, 5),
      end_time: s.end_time.slice(0, 5),
    })),
  );
  function update(index: number, patch: Partial<ScheduleRow>) {
    setRows((previous) =>
      previous.map((r, i) => (i === index ? { ...r, ...patch } : r)),
    );
  }
  return (
    <TaskForm
      label="Αποθήκευση εβδομαδιαίου ωραρίου"
      onCancel={onClose}
      onSave={async () => {
        await api(`/api/admin/doctors/${doctor.id}/schedules`, "PUT", {
          schedules: rows.map(
            ({ weekday, start_time, end_time, slot_minutes }) => ({
              weekday,
              start_time,
              end_time,
              slot_minutes,
            }),
          ),
        });
      }}
    >
      <legend>Ωράριο · {doctor.full_name}</legend>
      <p>
        Ώρες Ελλάδας, επαναλαμβανόμενες κάθε εβδομάδα. Χωρίς ωράριο δεν
        προσφέρονται νέες κρατήσεις. Οι υπάρχουσες κρατήσεις διατηρούν τη
        διάρκειά τους.
      </p>
      {rows.map((row, index) => (
        <div key={index} className="workspace-schedule-row">
          <Field label="Ημέρα">
            <select
              value={row.weekday}
              onChange={(e) =>
                update(index, { weekday: Number(e.target.value) })
              }
            >
              {weekdays.map((day, i) => (
                <option value={i} key={day}>
                  {day}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Από">
            <input
              type="time"
              required
              value={row.start_time}
              onChange={(e) => update(index, { start_time: e.target.value })}
            />
          </Field>
          <Field label="Έως">
            <input
              type="time"
              required
              value={row.end_time}
              onChange={(e) => update(index, { end_time: e.target.value })}
            />
          </Field>
          <Field label="Λεπτά / επίσκεψη">
            <input
              type="number"
              required
              min={5}
              max={120}
              value={row.slot_minutes}
              onChange={(e) =>
                update(index, { slot_minutes: Number(e.target.value) })
              }
            />
          </Field>
          <button
            type="button"
            className="workspace-danger"
            onClick={() => setRows(rows.filter((_, i) => i !== index))}
          >
            Αφαίρεση
          </button>
        </div>
      ))}
      <button
        type="button"
        disabled={rows.length >= 35}
        onClick={() =>
          setRows([
            ...rows,
            {
              weekday: 1,
              start_time: "09:00",
              end_time: "13:00",
              slot_minutes: 20,
            },
          ])
        }
      >
        Προσθήκη διαστήματος
      </button>
      {!rows.length && <p>Δεν υπάρχει διαθέσιμο εβδομαδιαίο ωράριο.</p>}
    </TaskForm>
  );
}
export function Doctors() {
  const [q, setQ] = useState(""),
    [page, setPage] = useState(0),
    [edit, setEdit] = useState<Doctor | null | undefined>(),
    [schedule, setSchedule] = useState<Doctor | null>(null);
  const query = useData<Doctor[]>(
    `/api/admin/doctors?limit=${PAGE_SIZE}&offset=${page * PAGE_SIZE}&q=${encodeURIComponent(q)}`,
  );
  return (
    <>
      <Heading
        title="Ιατροί & ωράρια"
        description="Διαχειριστείτε τη δημόσια καταχώριση, τη σύνδεση με λογαριασμό και τη διαθεσιμότητα κρατήσεων."
      />
      <div className="workspace-toolbar">
        <Field label="Αναζήτηση ιατρού">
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
        <button
          className="workspace-primary"
          onClick={() => {
            setEdit(null);
            setSchedule(null);
          }}
        >
          Νέος ιατρός
        </button>
      </div>
      {edit !== undefined && (
        <DoctorEditor
          key={edit?.id ?? "new"}
          doctor={edit}
          onClose={() => setEdit(undefined)}
        />
      )}
      {schedule && (
        <ScheduleEditor
          key={schedule.id}
          doctor={schedule}
          onClose={() => setSchedule(null)}
        />
      )}
      <DataState
        loading={query.isPending}
        error={query.error}
        empty={!query.data?.length}
      >
        <Table
          label="Ιατροί"
          headers={[
            "Ιατρός",
            "Ειδικότητα",
            "Εμφάνιση",
            "Λογαριασμός",
            "Ενέργειες",
          ]}
        >
          {query.data?.map((d) => (
            <tr key={d.id}>
              <td>{d.full_name}</td>
              <td>{d.specialty}</td>
              <td>{d.is_published ? "Δημόσιος" : "Κρυφός"}</td>
              <td>{d.user_id ? "Συνδεδεμένος" : "Χωρίς σύνδεση"}</td>
              <td>
                <div className="workspace-actions">
                  <button
                    onClick={() => {
                      setEdit(d);
                      setSchedule(null);
                    }}
                  >
                    Επεξεργασία
                  </button>
                  <button
                    onClick={() => {
                      setSchedule(d);
                      setEdit(undefined);
                    }}
                  >
                    Ωράριο
                  </button>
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

function contentState(row: Announcement) {
  return row.archived_at
    ? "Αρχειοθετημένο"
    : !row.published_at
      ? "Πρόχειρο"
      : row.review_required && row.approved_version !== row.version
        ? "Αναμένει έγκριση"
        : new Date(row.published_at).getTime() > Date.now()
          ? "Προγραμματισμένο"
          : "Δημοσιευμένο";
}
function ContentEditor({
  initial,
  onClose,
}: {
  initial: Announcement | null;
  onClose: () => void;
}) {
  const [saved, setSaved] = useState(initial),
    [title, setTitle] = useState(initial?.title ?? ""),
    [body, setBody] = useState(initial?.content ?? ""),
    [mode, setMode] = useState(initial?.published_at ? "keep" : "draft"),
    [preview, setPreview] = useState(false);
  const [review, setReview] = useState(initial?.review_required ?? false),
    [media, setMedia] = useState(initial?.media_id ?? "");
  const [kind, setKind] = useState(initial?.kind ?? "announcement");
  const [scheduled, setScheduled] = useState("");
  const [archived, setArchived] = useState(Boolean(initial?.archived_at));
  const [imageUpload, setImageUpload] = useState<PendingPostImage | null>(null);
  const snapshot = JSON.stringify({ title, body, mode, review, media, kind, scheduled, archived, imageUpload: imageUpload ? [imageUpload.file.name, imageUpload.file.size, imageUpload.file.lastModified, imageUpload.alt] : null });
  const [baseline, setBaseline] = useState(snapshot);
  const dirty = snapshot !== baseline;
  const confirmLeave = useUnsavedChanges(dirty);
  const heading = useRef<HTMLHeadingElement>(null);
  const session = useData<{ user: SessionUser }>("/api/auth/session");
  useEffect(() => { heading.current?.focus(); }, []);
  function close() { if (confirmLeave()) onClose(); }
  const saveLabel = archived ? "Αποθήκευση στην αρχειοθήκη" : mode === "draft" ? "Αποθήκευση προχείρου" : mode === "schedule" ? "Προγραμματισμός δημοσίευσης" : mode === "now" ? review ? "Υποβολή για έγκριση" : "Δημοσίευση τώρα" : "Αποθήκευση αλλαγών";
  return (
    <div className="cms-editor">
      <button type="button" className="cms-back" onClick={close}><ArrowLeft size={18} aria-hidden="true" />Επιστροφή στις δημοσιεύσεις</button>
      <div className="workspace-heading">
        <h1 ref={heading} tabIndex={-1}>{saved ? "Επεξεργασία δημοσίευσης" : "Νέα δημοσίευση"}</h1>
        <p>Γράψτε το κείμενο, ελέγξτε την προεπισκόπηση και επιλέξτε πότε θα εμφανιστεί στην ιστοσελίδα.</p>
      </div>
      <TaskForm
        className="cms-editor-form"
        label={saveLabel}
        onCancel={close}
        cancelLabel="Επιστροφή στη λίστα"
        successMessage="Η δημοσίευση αποθηκεύτηκε. Μπορείτε να συνεχίσετε την επεξεργασία ή να επιστρέψετε στη λίστα."
        onSave={async () => {
          let mediaId = media;
          if (imageUpload) {
            mediaId = await uploadPostImage(imageUpload, title);
            setMedia(mediaId);
            setImageUpload(null);
          }
          const published_at =
            mode === "draft"
              ? null
              : mode === "now"
                ? new Date().toISOString()
                : mode === "schedule"
                  ? new Date(scheduled).toISOString()
                  : (saved?.published_at ?? null);
          const row = await api<Announcement>(
            saved
              ? `/api/admin/announcements/${saved.id}`
              : "/api/admin/announcements",
            saved ? "PATCH" : "POST",
            {
              title,
              content: body,
              kind,
              published_at,
              archived,
              review_required: review,
              media_id: mediaId || null,
              ...(saved ? { version: saved.version } : {}),
            },
          );
          setSaved(row);
          const nextMode = row.published_at ? "keep" : "draft";
          setTitle(row.title);
          setBody(row.content);
          setMode(nextMode);
          setScheduled("");
          setBaseline(JSON.stringify({ title: row.title, body: row.content, mode: nextMode, review, media: mediaId, kind, scheduled: "", archived, imageUpload: null }));
        }}
      >
        <legend>Στοιχεία δημοσίευσης</legend>
        <p className="cms-save-state" role="status">{dirty ? "Έχετε μη αποθηκευμένες αλλαγές." : saved ? "Όλες οι αλλαγές έχουν αποθηκευτεί." : "Η νέα δημοσίευση ξεκινά ως πρόχειρο."}</p>
        {saved && (
          <p>
            Κατάσταση: {contentState(saved)} · Έκδοση {saved.version}
            {saved.published_at ? ` · ${dateTime(saved.published_at)}` : ""}
          </p>
        )}
        <Field label="Τίτλος">
          <input
            autoComplete="off"
            required
            maxLength={300}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </Field>
        <Field label="Τύπος">
          <select name="kind" value={kind} onChange={(event) => setKind(event.target.value as Announcement["kind"])}>
            {Object.entries(kinds).map(([v, label]) => (
              <option key={v} value={v}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Κείμενο">
          <textarea
            required
            maxLength={20000}
            rows={12}
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
        </Field>
        <p>
          Απλό κείμενο με παραγράφους. Μην καταχωρίζετε προσωπικά ή ιατρικά
          δεδομένα σε δημόσιο περιεχόμενο.
        </p>
        <MediaPicker value={media} onChange={setMedia} upload={imageUpload} onUploadChange={setImageUpload} />
        <section className="cms-publishing" aria-labelledby="cms-publishing-title">
          <h2 id="cms-publishing-title">Δημοσίευση</h2>
          <div className="workspace-grid">
          <Field label="Πότε θα εμφανιστεί">
            <select value={mode} onChange={(e) => setMode(e.target.value)}>
              {saved?.published_at && (
                <option value="keep">Διατήρηση δημοσίευσης</option>
              )}
              <option value="draft">
                Πρόχειρο (δεν εμφανίζεται δημόσια)
              </option>
              <option value="now">Δημοσίευση τώρα</option>
              <option value="schedule">Προγραμματισμός δημοσίευσης</option>
            </select>
          </Field>
          {mode === "schedule" && (
            <Field label="Ημερομηνία και ώρα της συσκευής σας">
              <input type="datetime-local" required name="scheduled" value={scheduled} onChange={(event) => setScheduled(event.target.value)} />
            </Field>
          )}
          </div>
          <p>{archived ? "Η δημοσίευση θα παραμείνει στην αρχειοθήκη και δεν θα εμφανίζεται δημόσια." : mode === "draft" ? "Θα αποθηκευτεί μόνο στον χώρο διαχείρισης. Αν ήταν δημοσιευμένη, θα αποσυρθεί από την ιστοσελίδα." : review ? "Η νέα έκδοση θα εμφανιστεί δημόσια μετά την έγκριση άλλου συντάκτη και την επιλεγμένη ώρα δημοσίευσης." : mode === "schedule" ? "Θα εμφανιστεί αυτόματα στην ημερομηνία και ώρα που επιλέξατε." : mode === "now" ? "Με την αποθήκευση, το κείμενο θα εμφανιστεί αμέσως στη δημόσια ιστοσελίδα." : "Οι αλλαγές θα ακολουθήσουν την τρέχουσα ημερομηνία και κατάσταση δημοσίευσης."}</p>
          {(media || imageUpload) && <p>Οι νέες μεταφορτώσεις παραμένουν ιδιωτικές στο πρόχειρο. Με τη δημοσίευση ή την έγκριση της ανάρτησης γίνονται διαθέσιμες δημόσια.</p>}
        </section>
        <details className="cms-options">
          <summary>Έγκριση & αρχειοθέτηση</summary>
          <label className="workspace-check">
            <input type="checkbox" checked={review} disabled={Boolean(saved?.review_required && session.data?.user.role !== "admin")} onChange={(event) => setReview(event.target.checked)} />
            Απαιτείται έγκριση από δεύτερο συντάκτη
          </label>
          {saved?.review_required && session.data?.user.role !== "admin" && <p>Μόνο διαχειριστής μπορεί να απενεργοποιήσει την υπάρχουσα απαίτηση έγκρισης.</p>}
          {saved && <label className="workspace-check"><input type="checkbox" name="archived" checked={archived} onChange={(event) => setArchived(event.target.checked)} />Αρχειοθέτηση και απόκρυψη από την ιστοσελίδα</label>}
        </details>
        <button type="button" aria-expanded={preview} aria-controls="cms-text-preview" onClick={() => setPreview(!preview)}>
          {preview ? "Κλείσιμο προεπισκόπησης" : "Προεπισκόπηση κειμένου"}
        </button>
        {preview && (
          <article id="cms-text-preview" className="workspace-detail">
            <h2>{title || "Χωρίς τίτλο"}</h2>
            <p className="workspace-preview">
              {body || "Το κείμενό σας θα εμφανιστεί εδώ."}
            </p>
          </article>
        )}
        {saved?.published_at &&
          !saved.archived_at &&
          mode !== "schedule" &&
          contentState(saved) === "Δημοσιευμένο" && (
            <a
              href={`/announcements/${saved.id}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Προβολή στη δημόσια ιστοσελίδα
            </a>
          )}
      </TaskForm>
      {saved && (
        <ContentHistory row={saved} type="announcement" onChanged={onClose} hasUnsavedChanges={dirty} />
      )}
    </div>
  );
}
export function Content({ create = false }: { create?: boolean }) {
  const [q, setQ] = useState(""),
    [page, setPage] = useState(0),
    [editing, setEditing] = useState<Announcement | null | undefined>(create ? null : undefined);
  const query = useData<Announcement[]>(
    `/api/admin/announcements?limit=${PAGE_SIZE}&offset=${page * PAGE_SIZE}&q=${encodeURIComponent(q)}`,
  );
  if (editing !== undefined) return <ContentEditor key={editing?.id ?? "new"} initial={editing} onClose={() => setEditing(undefined)} />;
  return (
    <>
      <Heading
        title="Νέα & ανακοινώσεις"
        focusOnMount
        description="Νέα, ανακοινώσεις και πληροφορίες ασθενών. Αποθηκεύστε πρόχειρα, ελέγξτε το κείμενο και δημοσιεύστε όταν είναι έτοιμο."
      />
      <div className="workspace-toolbar">
        <Field label="Αναζήτηση τίτλου">
          <input
            type="search"
            maxLength={160}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
          />
        </Field>
        <button disabled={query.isFetching} onClick={() => query.refetch()}>
          <RefreshCw size={17} aria-hidden="true" /> Ανανέωση
        </button>
        <button className="workspace-primary" onClick={() => setEditing(null)}>
          <Plus size={18} aria-hidden="true" /> Νέα δημοσίευση
        </button>
      </div>
      <DataState
        loading={query.isPending}
        error={query.error}
        empty={!query.data?.length}
      >
        <section className="cms-publications" aria-label="Δημοσιεύσεις">
          <Table label="Πίνακας δημοσιεύσεων" headers={["Δημοσίευση", "Τύπος", "Κατάσταση", "Δημοσίευση στις", "Τελευταία ενημέρωση", "Ενέργειες"]}>
          {query.data?.map((row) => (
            <tr key={row.id}>
              <td data-label="Δημοσίευση"><div className="cms-publication-summary">
                {row.media_id && <Image unoptimized src={`/api/admin/media/${row.media_id}/file`} alt="" width={88} height={64} className="cms-publication-thumb" />}
                <div><h2>{row.title}</h2><p>{row.content.slice(0, 150)}{row.content.length > 150 ? "…" : ""}</p></div>
              </div></td>
              <td data-label="Τύπος">{kinds[row.kind]}</td>
              <td data-label="Κατάσταση"><span className="workspace-badge">{contentState(row)}</span></td>
              <td data-label="Δημοσίευση στις">{row.published_at ? dateTime(row.published_at) : "Δεν έχει δημοσιευτεί"}</td>
              <td data-label="Τελευταία ενημέρωση">{dateTime(row.updated_at)}</td>
              <td data-label="Ενέργειες"><button type="button" aria-label={`Επεξεργασία: ${row.title}`} onClick={() => setEditing(row)}>Επεξεργασία</button></td>
            </tr>
          ))}
          </Table>
        </section>
      </DataState>
      <Pager page={page} setPage={setPage} length={query.data?.length ?? 0} />
    </>
  );
}

function AccountEditor({
  account,
  onClose,
}: {
  account: Account | null;
  onClose: () => void;
}) {
  const [operation, setOperation] = useState("revoke");
  return (
    <TaskForm
      label={
        account ? "Εφαρμογή αλλαγής λογαριασμού" : "Δημιουργία λογαριασμού"
      }
      onCancel={onClose}
      onSave={async (data, form) => {
        if (account)
          await api(
            `/api/admin/accounts/${account.id}`,
            "PATCH",
            operation === "password"
              ? { password: String(data.get("password")) }
              : operation === "enabled"
                ? { enabled: !account.enabled }
                : { revoke_sessions: true },
          );
        else
          await api("/api/admin/accounts", "POST", {
            email: text(data, "email"),
            full_name: text(data, "full_name"),
            role: text(data, "role"),
            password: String(data.get("password")),
          });
        form.reset();
        onClose();
      }}
    >
      <legend>
        {account ? `Διαχείριση · ${account.full_name}` : "Νέος λογαριασμός"}
      </legend>
      {!account ? (
        <>
          <div className="workspace-grid">
            <Field label="Ονοματεπώνυμο">
              <input name="full_name" required minLength={2} maxLength={160} />
            </Field>
            <Field label="Email">
              <input
                name="email"
                type="email"
                required
                maxLength={254}
                autoComplete="off"
              />
            </Field>
            <Field label="Ρόλος">
              <select name="role" defaultValue="patient">
                {Object.entries(roles).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <p>
            Δικαιούχος: προσωπικό Portal. Ιατρός: δικά του ραντεβού και ενεργές
            αναθέσεις. IT: μόνο CMS. Διαχειριστής: κλινική και διοικητική
            διαχείριση.
          </p>
        </>
      ) : (
        <>
          <p>
            {account.email} · {roles[account.role]} ·{" "}
            {account.enabled ? "Ενεργός" : "Ανενεργός"}
          </p>
          <Field label="Ενέργεια">
            <select
              value={operation}
              onChange={(e) => setOperation(e.target.value)}
            >
              <option value="revoke">Ανάκληση όλων των συνεδριών</option>
              <option value="enabled">
                {account.enabled
                  ? "Απενεργοποίηση λογαριασμού"
                  : "Ενεργοποίηση λογαριασμού"}
              </option>
              <option value="password">Ορισμός νέου κωδικού</option>
            </select>
          </Field>
          <p>
            Η ενέργεια τερματίζει όλες τις τρέχουσες συνεδρίες αυτού του
            λογαριασμού. Ο ρόλος παραμένει σταθερός για να προστατεύονται οι
            συνδέσεις με ιατρικά δεδομένα.
          </p>
        </>
      )}
      {(!account || operation === "password") && (
        <Field label="Κωδικός (τουλάχιστον 12 χαρακτήρες)">
          <input
            name="password"
            type="password"
            required
            minLength={12}
            maxLength={256}
            autoComplete="new-password"
          />
        </Field>
      )}
    </TaskForm>
  );
}
export function Accounts({ user }: { user: SessionUser }) {
  const [q, setQ] = useState(""),
    [page, setPage] = useState(0),
    [editing, setEditing] = useState<Account | null | undefined>(),
    [role, setRole] = useState("");
  const query = useData<Account[]>(
    `/api/admin/accounts?limit=${PAGE_SIZE}&offset=${page * PAGE_SIZE}&q=${encodeURIComponent(q)}${role ? `&role=${role}` : ""}`,
  );
  const grants = useData<{ role_name: string; permission_name: string }[]>(
    "/api/admin/permissions",
  );
  return (
    <>
      <Heading
        title="Λογαριασμοί & δικαιώματα"
        description="Δημιουργήστε προσωπικούς λογαριασμούς, απενεργοποιήστε πρόσβαση και ανακαλέστε συνεδρίες. Ο δικός σας λογαριασμός προστατεύεται από απενεργοποίηση."
      />
      <div className="workspace-toolbar">
        <Field label="Αναζήτηση ονόματος / email">
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
          />
        </Field>
        <Field label="Ρόλος">
          <select
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              setPage(0);
            }}
          >
            <option value="">Όλοι</option>
            {Object.entries(roles).map(([v, label]) => (
              <option key={v} value={v}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <button disabled={query.isFetching} onClick={() => query.refetch()}>
          Ανανέωση
        </button>
        <button className="workspace-primary" onClick={() => setEditing(null)}>
          Νέος λογαριασμός
        </button>
      </div>
      <details className="workspace-detail">
        <summary>Τρέχοντα δικαιώματα ανά ρόλο</summary>
        <DataState loading={grants.isPending} error={grants.error}>
          <dl>
            {Object.entries(roles).map(([v, label]) => (
              <div key={v}>
                <dt>{label}</dt>
                <dd>
                  {grants.data
                    ?.filter((g) => g.role_name === v)
                    .map(
                      (g) =>
                        permissionLabels[g.permission_name] ??
                        g.permission_name,
                    )
                    .join(", ") || "Χωρίς δικαιώματα"}
                </dd>
              </div>
            ))}
          </dl>
        </DataState>
      </details>
      {editing !== undefined && (
        <AccountEditor
          key={editing?.id ?? "new"}
          account={editing}
          onClose={() => setEditing(undefined)}
        />
      )}
      <DataState
        loading={query.isPending}
        error={query.error}
        empty={!query.data?.length}
      >
        <Table
          label="Λογαριασμοί"
          headers={["Ονοματεπώνυμο", "Email", "Ρόλος", "Πρόσβαση", "Ενέργεια"]}
        >
          {query.data?.map((row) => (
            <tr key={row.id}>
              <td>{row.full_name}</td>
              <td>{row.email}</td>
              <td>{roles[row.role]}</td>
              <td>{row.enabled ? "Ενεργός" : "Ανενεργός"}</td>
              <td>
                {row.id === user.id ? (
                  "Ο λογαριασμός σας"
                ) : (
                  <button onClick={() => setEditing(row)}>Διαχείριση</button>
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
const actionLabels: Record<string, string> = {
  login: "Σύνδεση",
  logout: "Αποσύνδεση",
  read: "Προβολή",
  create: "Δημιουργία",
  update: "Ενημέρωση",
  update_status: "Αλλαγή κατάστασης",
  download: "Λήψη αρχείου",
  release: "Έκδοση αποτελέσματος",
  assign: "Ανάθεση",
  unassign: "Ανάκληση ανάθεσης",
  publish: "Δημοσίευση",
  save_draft: "Αποθήκευση πρόχειρου",
  archive: "Αρχειοθέτηση",
  set_enabled: "Αλλαγή πρόσβασης",
  revoke_sessions: "Ανάκληση συνεδριών",
  reset_password: "Αλλαγή κωδικού",
  replace_schedules: "Αλλαγή ωραρίου",
};
export function AuditLog() {
  const [q, setQ] = useState(""),
    [page, setPage] = useState(0),
    query = useData<Audit[]>(
      `/api/admin/audit?limit=${PAGE_SIZE}&offset=${page * PAGE_SIZE}&q=${encodeURIComponent(q)}`,
    );
  return (
    <>
      <Heading
        title="Καταγραφή ενεργειών"
        description="Ιστορικό πρόσβασης και αλλαγών. Καταγράφονται χρήστης, ενέργεια και αναγνωριστικά, χωρίς κωδικούς ή ιατρικά κείμενα."
      />
      <div className="workspace-toolbar">
        <Field label="Φίλτρο τύπου εγγραφής">
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
            placeholder="π.χ. appointment, account"
          />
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
        <Table
          label="Ιστορικό ενεργειών"
          headers={["Χρόνος", "Χρήστης", "Ενέργεια", "Εγγραφή"]}
        >
          {query.data?.map((row) => (
            <tr key={row.id}>
              <td>{dateTime(row.created_at)}</td>
              <td>{row.actor_id || "Σύστημα"}</td>
              <td>{actionLabels[row.action] ?? row.action}</td>
              <td>
                {row.entity_type}
                <small>{row.entity_id || "—"}</small>
              </td>
            </tr>
          ))}
        </Table>
      </DataState>
      <Pager page={page} setPage={setPage} length={query.data?.length ?? 0} />
    </>
  );
}
