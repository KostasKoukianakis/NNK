"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import { CONTACT_FAQS } from "@/lib/content/faq";
import { PATIENT_PAGES } from "@/lib/content/patient-pages";
import { DEFAULT_CONTACT } from "@/lib/content/site-settings";
import {
  api,
  DataState,
  dateTime,
  Field,
  Heading,
  PAGE_SIZE,
  Pager,
  Table,
  TaskForm,
  text,
  useData,
  useTask,
  useUnsavedChanges,
  type SessionUser,
} from "./shared";
import { athensInput } from "./operations";

interface Versioned {
  id: string;
  version: number;
  review_required: boolean;
  last_editor_id: string | null;
  approved_version: number | null;
  published_at: string | null;
  archived_at: string | null;
}
interface Revision {
  id: string;
  version: number;
  payload: Record<string, unknown>;
  created_at: string;
  editor_id: string | null;
}
export function ContentHistory({
  row,
  type,
  onChanged,
  hasUnsavedChanges = false,
}: {
  row: Versioned;
  type: "announcement" | "document";
  onChanged: () => void;
  hasUnsavedChanges?: boolean;
}) {
  const [open, setOpen] = useState(false),
    [page, setPage] = useState(0),
    task = useTask(),
    session = useData<{ user: SessionUser }>("/api/auth/session");
  return (
    <section className="workspace-section">
      <p>
        Έκδοση {row.version} ·{" "}
        {row.review_required
          ? row.approved_version === row.version
            ? "Εγκεκριμένη από δεύτερο συντάκτη"
            : "Αναμένει έγκριση δεύτερου συντάκτη"
          : "Χωρίς δεύτερη έγκριση"}
      </p>
      <div className="workspace-actions">
        {row.review_required &&
          row.approved_version !== row.version &&
          row.published_at &&
          !row.archived_at && (
            <button
              disabled={
                task.busy ||
                hasUnsavedChanges ||
                !session.data ||
                session.data.user.id === row.last_editor_id
              }
              onClick={() =>
                task.run(async () => {
                  await api(
                    `/api/admin/revisions/${type}/${row.id}/approve`,
                    "POST",
                    { version: row.version },
                  );
                  onChanged();
                }, "Η έκδοση εγκρίθηκε.")
              }
            >
              Έγκριση δημοσίευσης
            </button>
          )}
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
        >
          Ιστορικό εκδόσεων
        </button>
      </div>
      {hasUnsavedChanges && <p>Αποθηκεύστε τις αλλαγές ή ανοίξτε ξανά την εγγραφή πριν από έγκριση ή επαναφορά έκδοσης.</p>}
      {row.review_required && session.data?.user.id === row.last_editor_id && (
        <p>Την έγκριση δίνει άλλος λογαριασμός διαχειριστή ή IT.</p>
      )}
      {open && (
        <RevisionList
          row={row}
          type={type}
          page={page}
          setPage={setPage}
          onChanged={onChanged}
          hasUnsavedChanges={hasUnsavedChanges}
        />
      )}
      {task.feedback}
    </section>
  );
}
function RevisionList({
  row,
  type,
  page,
  setPage,
  onChanged,
  hasUnsavedChanges,
}: {
  row: Versioned;
  type: string;
  page: number;
  setPage: (page: number) => void;
  onChanged: () => void;
  hasUnsavedChanges: boolean;
}) {
  const query = useData<Revision[]>(
      `/api/admin/revisions/${type}/${row.id}?limit=${PAGE_SIZE}&offset=${page * PAGE_SIZE}`,
    ),
    task = useTask();
  return (
    <>
      <DataState
        loading={query.isPending}
        error={query.error}
        empty={!query.data?.length}
      >
        <Table
          label="Ιστορικό περιεχομένου"
          headers={["Έκδοση", "Αποθήκευση", "Κείμενο", "Επαναφορά"]}
        >
          {query.data?.map((r) => (
            <tr key={r.id}>
              <td>{r.version}</td>
              <td>{dateTime(r.created_at)}</td>
              <td>
                <details>
                  <summary>{String(r.payload.title ?? "Περιεχόμενο")}</summary>
                  <RevisionPreview
                    value={r.payload.content ?? r.payload.payload}
                  />
                </details>
              </td>
              <td>
                <button
                  disabled={task.busy || hasUnsavedChanges || r.version === row.version}
                  onClick={() =>
                    task.run(async () => {
                      await api(
                        `/api/admin/revisions/${type}/${row.id}/restore`,
                        "POST",
                        { revision: r.version, version: row.version },
                      );
                      onChanged();
                    }, "Η παλαιότερη έκδοση αποθηκεύτηκε ως νέο πρόχειρο.")
                  }
                >
                  Επαναφορά ως νέο πρόχειρο
                </button>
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
function RevisionPreview({ value }: { value: unknown }) {
  if (typeof value === "string")
    return <p className="workspace-prewrap">{value}</p>;
  if (Array.isArray(value))
    return (
      <ul>
        {value.map((v, i) => (
          <li key={i}>
            <RevisionPreview value={v} />
          </li>
        ))}
      </ul>
    );
  if (value && typeof value === "object")
    return (
      <dl>
        {Object.entries(value).map(([k, v]) => (
          <div key={k}>
            <dt>{fieldLabels[k] ?? k}</dt>
            <dd>
              <RevisionPreview value={v} />
            </dd>
          </div>
        ))}
      </dl>
    );
  return null;
}
type Tree = string | Tree[] | { [key: string]: Tree };
const fieldLabels: Record<string, string> = {
  email: "Email",
  addressLine: "Διεύθυνση",
  postalCode: "ΤΚ",
  secretariatHours: "Ωράριο γραμματείας",
  phones: "Τηλέφωνα",
  directorate: "Διεύθυνση νοσοκομείου",
  secretariat: "Γραμματεία",
  appointments: "Ραντεβού",
  emergency: "Επείγοντα",
  hyperbaric: "Υπερβαρική",
  patientTransport: "Διακομιδές",
  eyebrow: "Θεματική ένδειξη",
  title: "Τίτλος",
  lead: "Εισαγωγικές παράγραφοι",
  sections: "Ενότητες",
  body: "Παράγραφοι",
  steps: "Βήματα",
  bullets: "Σημεία",
  cards: "Πληροφορίες",
  rows: "Γραμμές πληροφοριών",
  label: "Ετικέτα",
  value: "Κείμενο",
  href: "Σύνδεσμος",
  phone: "Τηλέφωνο κλήσης",
  chips: "Σύντομες ενδείξεις",
  note: "Σημείωση",
  links: "Σχετικοί σύνδεσμοι",
  id: "Αναγνωριστικό",
  question: "Ερώτηση",
  answer: "Απάντηση",
};
function blankItem(key: string): Tree {
  if (key === "sections") return { title: "Νέα ενότητα", body: [""] };
  if (key === "rows") return { label: "", value: "" };
  if (key === "links") return { label: "", href: "/" };
  if (key === "cards") return { title: "", body: "" };
  if (key === "faq")
    return { id: `faq-${Date.now()}`, question: "", answer: [""] };
  return "";
}
function TreeEditor({
  value,
  onChange,
  label,
  fieldKey,
}: {
  value: Tree;
  onChange: (v: Tree) => void;
  label: string;
  fieldKey: string;
}) {
  if (typeof value === "string")
    return (
      <Field label={label}>
        {["body", "lead", "content", "answer", "note", "question"].includes(fieldKey) ||
        value.length > 150 ? (
          <textarea
            rows={3}
            value={value}
            maxLength={4000}
            onChange={(e) => onChange(e.target.value)}
          />
        ) : (
          <input
            value={value}
            maxLength={500}
            onChange={(e) => onChange(e.target.value)}
          />
        )}
      </Field>
    );
  if (Array.isArray(value))
    return (
      <fieldset className="workspace-content-fields">
        <legend>{label}</legend>
        {value.map((v, i) => {
          const controls = <><TreeEditor
              value={v}
              label={`${label} ${i + 1}`}
              fieldKey={fieldKey}
              onChange={(next) =>
                onChange(value.map((item, n) => (n === i ? next : item)))
              }
            />
            <button
              type="button"
              onClick={() => onChange(value.filter((_, n) => n !== i))}
            >
              Αφαίρεση στοιχείου {i + 1}
            </button>
          </>;
          return <div className="workspace-content-item" key={i}>{typeof v === "object" && !Array.isArray(v) ? <details className="cms-content-disclosure"><summary>{typeof v.question === "string" ? v.question || `Νέα ερώτηση ${i + 1}` : typeof v.title === "string" ? v.title || `${label} ${i + 1}` : `${label} ${i + 1}`}</summary>{controls}</details> : controls}</div>;
        })}
        <button
          type="button"
          disabled={value.length >= 40}
          onClick={() => onChange([...value, blankItem(fieldKey)])}
        >
          Προσθήκη στοιχείου
        </button>
      </fieldset>
    );
  return (
    <fieldset className="workspace-content-fields">
      <legend>{label}</legend>
      {Object.entries(value).map(([k, v]) => (
        <TreeEditor
          key={k}
          value={v}
          label={fieldLabels[k] ?? k}
          fieldKey={k}
          onChange={(next) => onChange({ ...value, [k]: next })}
        />
      ))}
    </fieldset>
  );
}
interface DocumentRow extends Versioned {
  key: string;
  title: string;
  payload: Tree;
}
const documentLabels: Record<string, string> = {
  hospital: "Στοιχεία επικοινωνίας & ωράριο",
  faq: "Συχνές ερωτήσεις",
  phones: "Τηλεφωνικός κατάλογος",
  access: "Πρόσβαση",
  admission: "Εισαγωγή & εξιτήριο",
  eligibility: "Δικαιούχοι",
  guidelines: "Οδηγίες ασθενών",
  rights: "Δικαιώματα ασθενών",
};
const defaults: Record<string, unknown> = {
  hospital: DEFAULT_CONTACT,
  faq: CONTACT_FAQS,
  ...PATIENT_PAGES,
};
function DocumentEditor({
  docKey,
  row: initialRow,
  onClose,
}: {
  docKey: string;
  row: DocumentRow | undefined;
  onClose: () => void;
}) {
  // Keep the version paired with the open draft when background queries refetch.
  const [row] = useState(initialRow);
  const [payload, setPayload] = useState<Tree>(
      () => structuredClone(row?.payload ?? defaults[docKey]) as Tree,
    ),
    [mode, setMode] = useState(row?.published_at ? "keep" : "draft"),
    [review, setReview] = useState(row?.review_required ?? false);
  const [preview, setPreview] = useState(false);
  const [scheduled, setScheduled] = useState("");
  const [baseline] = useState(() => JSON.stringify({ payload, mode, review, scheduled }));
  const dirty = baseline !== JSON.stringify({ payload, mode, review, scheduled });
  const confirmLeave = useUnsavedChanges(dirty);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  function close() { if (confirmLeave()) onClose(); }
  return (
    <div className="cms-editor">
      <button type="button" className="cms-back" onClick={close}><ArrowLeft size={18} aria-hidden="true" />Επιστροφή στις σελίδες</button>
      <div className="workspace-heading"><h1 ref={heading} tabIndex={-1}>{documentLabels[docKey]}</h1><p>Ενημερώστε τα στοιχεία και ελέγξτε τα πριν από τη δημοσίευση.</p></div>
      <TaskForm
        className="cms-editor-form"
        label={mode === "draft" ? "Αποθήκευση προχείρου" : mode === "now" ? review ? "Υποβολή για έγκριση" : "Δημοσίευση σελίδας" : mode === "schedule" ? "Προγραμματισμός δημοσίευσης" : "Αποθήκευση αλλαγών"}
        onCancel={close}
        cancelLabel="Επιστροφή στις σελίδες"
        onSave={async () => {
          await api(`/api/admin/documents/${docKey}`, "PUT", {
            title: documentLabels[docKey],
            payload,
            version: row?.version ?? 0,
            review_required: review,
            published_at:
              mode === "draft"
                ? null
                : mode === "now"
                  ? new Date().toISOString()
                  : mode === "schedule"
                    ? athensInput(scheduled)
                    : (row?.published_at ?? null),
            archived: false,
          });
          onClose();
        }}
      >
        <legend>Περιεχόμενο σελίδας</legend>
        <p>
          Οι αλλαγές χρησιμοποιούν το υπάρχον πρότυπο της δημόσιας σελίδας. Τα
          πεδία αποθηκεύονται ως απλό κείμενο.
        </p>
        <TreeEditor
          value={payload}
          onChange={setPayload}
          label={documentLabels[docKey]}
          fieldKey={docKey}
        />
        <Field label="Δημοσίευση">
          <select value={mode} onChange={(e) => setMode(e.target.value)}>
            {row?.published_at && (
              <option value="keep">Διατήρηση ημερομηνίας</option>
            )}
            <option value="draft">Πρόχειρο / απόσυρση</option>
            <option value="now">Δημοσίευση τώρα</option>
            <option value="schedule">Προγραμματισμός</option>
          </select>
        </Field>
        {mode === "schedule" && (
          <Field label="Δημοσίευση στις (ώρα Ελλάδας)">
            <input type="datetime-local" name="scheduled" required value={scheduled} onChange={(event) => setScheduled(event.target.value)} />
          </Field>
        )}
        <label className="workspace-check">
          <input
            type="checkbox"
            checked={review}
            onChange={(e) => setReview(e.target.checked)}
          />
          Απαιτείται έγκριση από δεύτερο συντάκτη
        </label>
        <p>
          Η απενεργοποίηση ήδη ενεργής δεύτερης έγκρισης επιτρέπεται μόνο σε
          διαχειριστή. Η απόσυρση επαναφέρει τα αρχικά στοιχεία της ιστοσελίδας.
        </p>
        <button
          type="button"
          onClick={() => setPreview(!preview)}
          aria-expanded={preview}
        >
          Προεπισκόπηση κειμένου
        </button>
        {preview && (
          <section className="workspace-preview">
            <RevisionPreview value={payload} />
          </section>
        )}
      </TaskForm>
      {row && <ContentHistory row={row} type="document" onChanged={onClose} hasUnsavedChanges={dirty} />}
    </div>
  );
}
export function SiteContent() {
  const query = useData<DocumentRow[]>("/api/admin/documents"),
    [editing, setEditing] = useState<string | null>(null);
  if (editing && query.data) return <DocumentEditor key={editing} docKey={editing} row={query.data.find((d) => d.key === editing)} onClose={() => setEditing(null)} />;
  return (
    <>
      <Heading
        title="Σελίδες & στοιχεία ιστοσελίδας"
        focusOnMount
        description="Επεξεργασία πληροφοριών, τηλεφώνων, ωραρίου και συχνών ερωτήσεων με διατήρηση της εμφάνισης του ΝΝΚ."
      />
      <div className="workspace-toolbar">
        <button disabled={query.isFetching} onClick={() => query.refetch()}>
          Ανανέωση
        </button>
      </div>
      <DataState loading={query.isPending} error={query.error}>
        <section className="cms-list" aria-label="Διαχειρίσιμες πληροφορίες">
          {Object.entries(documentLabels).map(([key, label]) => {
            const row = query.data?.find((d) => d.key === key);
            return (
              <article key={key} className="cms-list-row">
                <div><h2>{label}</h2><p className="cms-row-meta"><span>
                  {!row
                    ? "Αρχικό περιεχόμενο"
                    : !row.published_at
                      ? "Πρόχειρο"
                      : row.review_required &&
                          row.approved_version !== row.version
                        ? "Αναμένει έγκριση"
                        : new Date(row.published_at) > new Date()
                          ? "Προγραμματισμένο"
                          : "Δημοσιευμένο"}
                </span>{row && <span>Έκδοση {row.version}</span>}</p></div>
                  <button
                    disabled={!query.data}
                    aria-label={`Επεξεργασία: ${label}`}
                    onClick={() => setEditing(key)}
                  >
                    Επεξεργασία
                  </button>
              </article>
            );
          })}
        </section>
      </DataState>
    </>
  );
}
export interface MediaRow {
  id: string;
  title: string;
  alt_text: string;
  mime_type: string;
  byte_size: number;
  published: boolean;
  created_at: string;
}
export interface PendingPostImage {
  file: File;
  alt: string;
}
export async function uploadPostImage(image: PendingPostImage, title: string) {
  const bytes = new Uint8Array(await image.file.arrayBuffer());
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 8192)
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192));
  const row = await api<{ id: string }>("/api/admin/media", "POST", {
    title: title.slice(0, 200), alt_text: image.alt.trim(), file_base64: btoa(binary),
  });
  return row.id;
}
export function MediaPicker({
  value,
  onChange,
  upload,
  onUploadChange,
}: {
  value: string;
  onChange: (value: string) => void;
  upload: PendingPostImage | null;
  onUploadChange: (image: PendingPostImage | null) => void;
}) {
  const query = useData<MediaRow[]>("/api/admin/media?limit=100");
  const [localPreview, setLocalPreview] = useState("");
  const [error, setError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const file = upload?.file;
  useEffect(() => {
    if (!file) {
      if (fileInput.current) fileInput.current.value = "";
      return;
    }
  }, [file]);
  useEffect(() => () => { if (localPreview) URL.revokeObjectURL(localPreview); }, [localPreview]);
  const selected = query.data?.find((image) => image.id === value);
  return (
    <section className="cms-post-image" aria-labelledby="cms-post-image-title">
      <h2 id="cms-post-image-title">Εικόνα δημοσίευσης</h2>
      <p>Ανεβάστε μια εικόνα από τη συσκευή σας ή επιλέξτε από τη βιβλιοθήκη. Θα αποθηκευτεί μαζί με την ανάρτηση.</p>
      <Field label="Μεταφόρτωση νέας εικόνας">
        <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => {
          const next = event.target.files?.[0];
          if (!next) return;
          if (!['image/png', 'image/jpeg', 'image/webp'].includes(next.type) || next.size === 0 || next.size > 5 * 1024 * 1024) {
            setError("Επιλέξτε PNG, JPEG ή WebP έως 5 MiB.");
            event.target.value = "";
            return;
          }
          setError("");
          setLocalPreview(URL.createObjectURL(next));
          onUploadChange({file: next, alt: upload?.alt ?? ""});
        }} />
      </Field>
      <p>PNG, JPEG ή WebP έως 5 MiB. Χρησιμοποιήστε υλικό κατάλληλο για δημόσια προβολή, χωρίς προσωπικά ή ιατρικά δεδομένα.</p>
      {error && <p role="alert">{error}</p>}
      <Field label="Ή επιλογή από τη βιβλιοθήκη">
        <select value={upload ? "" : value} onChange={(e) => {
          onUploadChange(null);
          if (fileInput.current) fileInput.current.value = "";
          setError("");
          onChange(e.target.value);
        }}>
          <option value="">Χωρίς επιλεγμένη εικόνα</option>
          {value && !query.data?.some((image) => image.id === value) && <option value={value}>Τρέχουσα εικόνα ανάρτησης</option>}
          {query.data
            ?.filter((m) => m.published || m.id === value)
            .map((m) => (
              <option key={m.id} value={m.id}>
                {m.title}
              </option>
            ))}
        </select>
      </Field>
      {query.error && <p role="alert">{query.error.message}</p>}
      {upload && <Field label="Περιγραφή εικόνας για αναγνώστες οθόνης"><input required maxLength={300} value={upload.alt} onChange={(event) => onUploadChange({...upload, alt: event.target.value})} /></Field>}
      {(upload || value) && <div className="cms-image-selection">
        {(!upload || localPreview) && <Image unoptimized src={upload ? localPreview : `/api/admin/media/${value}/file`} alt={upload?.alt || selected?.alt_text || "Προεπισκόπηση επιλεγμένης εικόνας"} width={640} height={360} className="cms-post-image-preview" />}
        <p>{upload ? `${upload.file.name} · ${Math.ceil(upload.file.size / 1024)} KiB · Νέα εικόνα, δεν έχει αποθηκευτεί ακόμη` : selected?.title ?? "Επιλεγμένη εικόνα"}</p>
        <button type="button" onClick={() => { onUploadChange(null); onChange(""); if (fileInput.current) fileInput.current.value = ""; }}>Αφαίρεση εικόνας από την ανάρτηση</button>
      </div>}
    </section>
  );
}
export function MediaLibrary() {
  const [page, setPage] = useState(0),
    [editing, setEditing] = useState<MediaRow | null>(null),
    query = useData<MediaRow[]>(
      `/api/admin/media?limit=${PAGE_SIZE}&offset=${page * PAGE_SIZE}`,
    );
  return (
    <>
      <Heading
        title="Βιβλιοθήκη πολυμέσων"
        description="Εικόνες για δημόσιες δημοσιεύσεις. PNG, JPEG ή WebP έως 5 MiB. Η μεταφόρτωση παραμένει ιδιωτική μέχρι τη ρητή δημοσίευση."
      />
      {!editing && <details className="workspace-section">
        <summary>Μεταφόρτωση εικόνας</summary>
        <TaskForm
          label="Μεταφόρτωση ως ιδιωτική εικόνα"
          onSave={async (data, form) => {
            const file = data.get("file");
            if (
              !(file instanceof File) ||
              !file.size ||
              file.size > 5 * 1024 * 1024
            )
              throw new Error("Επιλέξτε εικόνα έως 5 MiB.");
            const bytes = new Uint8Array(await file.arrayBuffer());
            let binary = "";
            for (let i = 0; i < bytes.length; i += 8192)
              binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
            await api("/api/admin/media", "POST", {
              title: text(data, "title"),
              alt_text: text(data, "alt_text"),
              file_base64: btoa(binary),
            });
            form.reset();
          }}
        >
          <Field label="Τίτλος εικόνας">
            <input name="title" required maxLength={200} />
          </Field>
          <Field label="Περιγραφή εικόνας για αναγνώστες οθόνης">
            <input name="alt_text" required maxLength={300} />
          </Field>
          <Field label="Αρχείο">
            <input
              type="file"
              name="file"
              accept="image/png,image/jpeg,image/webp"
              required
            />
          </Field>
          <p>Δημόσιο υλικό μόνο, χωρίς προσωπικά ή ιατρικά δεδομένα.</p>
        </TaskForm>
      </details>}
      {editing && (
        <TaskForm
          key={editing.id}
          className="cms-editor-form"
          label="Αποθήκευση εικόνας"
          onCancel={() => setEditing(null)}
          onSave={async (data) => {
            await api(`/api/admin/media/${editing.id}`, "PATCH", {
              title: text(data, "title"),
              alt_text: text(data, "alt_text"),
              published: data.get("published") === "on",
            });
            setEditing(null);
          }}
        >
          <Field label="Τίτλος">
            <input
              name="title"
              defaultValue={editing.title}
              required
              maxLength={200}
            />
          </Field>
          <Field label="Περιγραφή">
            <input
              name="alt_text"
              defaultValue={editing.alt_text}
              required
              maxLength={300}
            />
          </Field>
          <label className="workspace-check">
            <input
              name="published"
              type="checkbox"
              defaultChecked={editing.published}
            />
            Δημόσια εικόνα
          </label>
          <p>Η απόσυρση κρύβει την εικόνα από τη δημόσια σελίδα.</p>
        </TaskForm>
      )}
      {!editing && <><div className="workspace-toolbar">
        <button disabled={query.isFetching} onClick={() => query.refetch()}>
          Ανανέωση
        </button>
      </div>
      <DataState
        loading={query.isPending}
        error={query.error}
        empty={!query.data?.length}
      >
        <section className="cms-list" aria-label="Βιβλιοθήκη εικόνων">
          {query.data?.map((m) => (
            <article className="cms-list-row" key={m.id}>
              <div className="cms-media-summary">
                {/* Private previews require the current session and bypass public image optimization. */}
                <Image
                  unoptimized
                  src={`/api/admin/media/${m.id}/file`}
                  alt={m.alt_text}
                  width={120}
                  height={80}
                  className="workspace-media-preview"
                />
                <div><h2>{m.title}</h2><p className="cms-row-meta"><span>{Math.ceil(m.byte_size / 1024)} KiB</span><span>{m.published ? "Δημόσια" : "Ιδιωτική"}</span></p></div>
              </div>
              <button type="button" aria-label={`Επεξεργασία: ${m.title}`} onClick={() => setEditing(m)}>Επεξεργασία</button>
            </article>
          ))}
        </section>
      </DataState>
      <Pager page={page} setPage={setPage} length={query.data?.length ?? 0} />
      </>}
    </>
  );
}
