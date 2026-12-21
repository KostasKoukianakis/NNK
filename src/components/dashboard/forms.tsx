"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { changeAppointment, saveAnnouncement, saveDoctor, saveOwnDoctorProfile, saveSchedule, uploadResult, releaseResult, type ActionFeedback } from "@/lib/actions/dashboard";
import { ANNOUNCEMENT_CATEGORIES } from "@/lib/content/announcements";
import { ANNOUNCEMENT_IMAGES } from "@/lib/queries/announcement-media";
import type { Announcement, Department, Doctor } from "@/types/database";
import styles from "./dashboard.module.css";

function Notice({ state }: { state: ActionFeedback }) {
  return state?.error ? <p role="alert" className={styles.error}>{state.error}</p> : state?.success ? <p role="status" className={styles.success}>{state.success}</p> : null;
}
function Submit({ children, secondary = false }: { children: React.ReactNode; secondary?: boolean }) {
  const { pending } = useFormStatus();
  return <button className={`dash-button ${secondary ? "secondary" : ""}`} type="submit" disabled={pending}>{pending ? "Αποθήκευση…" : children}</button>;
}

export function AppointmentAction({ id, status, label, secondary }: { id: string; status: "confirmed" | "completed" | "cancelled"; label: string; secondary?: boolean }) {
  const [state, action] = useActionState(changeAppointment, null);
  return <form action={action}><input type="hidden" name="id" value={id} /><input type="hidden" name="status" value={status} /><Submit secondary={secondary}>{label}</Submit><Notice state={state} /></form>;
}

export function AnnouncementForm({ article }: { article?: Announcement }) {
  const [state, action] = useActionState(saveAnnouncement, null);
  return <form action={action} className={styles.form}>
    {article && <input type="hidden" name="id" value={article.id} />}
    <label>Τίτλος<input name="title" defaultValue={article?.title} required minLength={5} maxLength={180} /></label>
    <label>Κείμενο<textarea name="content" defaultValue={article?.content} rows={9} required minLength={20} maxLength={30000} /></label>
    <div className={styles.columns}><label>Κατηγορία<select name="category" defaultValue={article?.category ?? ANNOUNCEMENT_CATEGORIES[0]}>{ANNOUNCEMENT_CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></label>
    <label>Εικόνα<select name="image_path" defaultValue={article?.image_path ?? ANNOUNCEMENT_IMAGES[0].src}>{ANNOUNCEMENT_IMAGES.map(i => <option key={i.src} value={i.src}>{i.label}</option>)}</select></label></div>
    <label className={styles.checkbox}><input type="checkbox" name="published" defaultChecked={Boolean(article?.published_at)} />Δημοσίευση στον ιστότοπο</label>
    <p className={styles.hint}>Χωρίς δημοσίευση, η ανακοίνωση παραμένει προσχέδιο. Το κείμενο εμφανίζεται ως απλό κείμενο, χωρίς HTML.</p>
    <Notice state={state} /><div><Submit>{article ? "Αποθήκευση αλλαγών" : "Δημιουργία ανακοίνωσης"}</Submit></div>
  </form>;
}

export function DoctorForm({ doctor, departments, own = false }: { doctor: Doctor; departments: Pick<Department, "id" | "name">[]; own?: boolean }) {
  const [state, action] = useActionState(own ? saveOwnDoctorProfile : saveDoctor, null);
  return <form action={action} className={styles.form}>
    <input type="hidden" name="id" value={doctor.id} />
    {!own && <><label>Ονοματεπώνυμο<input name="full_name" defaultValue={doctor.full_name} minLength={3} maxLength={150} required /></label><label>Τμήμα<select name="department_id" defaultValue={doctor.department_id}>{departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label></>}
    <label>Ειδικότητα<input name="specialty" defaultValue={doctor.specialty} minLength={2} maxLength={120} required /></label>
    <label>Βιογραφικό<textarea name="bio" defaultValue={doctor.bio} rows={5} maxLength={5000} /></label>
    {!own && <label className={styles.checkbox}><input type="checkbox" name="is_published" defaultChecked={doctor.is_published} />Δημοσιευμένο προφίλ</label>}
    <Notice state={state} /><div><Submit>Αποθήκευση προφίλ</Submit></div>
  </form>;
}

export function ScheduleForm({ doctorId }: { doctorId: string }) {
  const [state, action] = useActionState(saveSchedule, null);
  return <form action={action} className={styles.form}>
    <input type="hidden" name="doctor_id" value={doctorId} />
    <label>Ημέρα<select name="weekday" defaultValue="1">{["Κυριακή", "Δευτέρα", "Τρίτη", "Τετάρτη", "Πέμπτη", "Παρασκευή", "Σάββατο"].map((d,i) => <option key={d} value={i}>{d}</option>)}</select></label>
    <div className={styles.columns}><label>Από<input type="time" name="start_time" defaultValue="09:00" required /></label><label>Έως<input type="time" name="end_time" defaultValue="12:00" required /></label></div>
    <label>Διάρκεια ραντεβού<select name="slot_minutes" defaultValue="20">{[10,15,20,30,45,60].map(n => <option key={n} value={n}>{n} λεπτά</option>)}</select></label>
    <Notice state={state} /><div><Submit>Προσθήκη ωραρίου</Submit></div>
  </form>;
}

export function ResultUploadForm({ patients }: { patients: { id: string; full_name: string }[] }) {
  const [state, action] = useActionState(uploadResult, null);
  return <form action={action} className={styles.form}>
    <label>Ασθενής<select name="patient_id" required defaultValue=""><option value="" disabled>Επιλέξτε ασθενή</option>{patients.map(p => <option key={p.id} value={p.id}>{p.full_name || "Ασθενής"}</option>)}</select></label>
    <label>Τίτλος αρχείου<input name="title" required minLength={3} maxLength={180} placeholder="π.χ. Δοκιμαστικό ενημερωτικό επίσκεψης" /></label>
    <label>Αρχείο PDF<input type="file" name="file" accept="application/pdf,.pdf" required /></label>
    <p className={styles.hint}>Έως 5 MB. Αποθηκεύεται ιδιωτικά και εμφανίζεται στον ασθενή μετά την αποδέσμευση.</p>
    <Notice state={state} /><div><Submit>Μεταφόρτωση αρχείου</Submit></div>
  </form>;
}

export function ReleaseResultForm({ id }: { id: string }) {
  const [state, action] = useActionState(releaseResult, null);
  return <form action={action}><input type="hidden" name="id" value={id} /><Submit>Αποδέσμευση στον ασθενή</Submit><Notice state={state} /></form>;
}
