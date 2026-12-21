"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { useFormStatus } from "react-dom";
import { requestAccess, approveAccess, rejectAccess, resendActivation, type AccessFeedback } from "@/lib/actions/access";
import { BotProtection } from "@/components/forms/bot-protection";
import styles from "@/components/dashboard/dashboard.module.css";

function Feedback({ state }: { state: AccessFeedback }) {
  return <>{state?.error && <p className={styles.error} role="alert">{state.error}</p>}{state?.success && <p className={styles.success} role="status">{state.success}</p>}{state?.activationUrl && <div className={styles.error}><strong>Μόνο για την εικονική επίδειξη</strong><p>Δεν στάλθηκε email. Ο προσωπικός σύνδεσμος δίνεται ιδιωτικά για να δοκιμαστεί η ενεργοποίηση. Μην τον δημοσιεύσετε.</p><a href={state.activationUrl} className={styles.rowLink} target="_blank" rel="noreferrer">Άνοιγμα δοκιμαστικής ενεργοποίησης</a></div>}</>;
}
function Submit({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return <button type="submit" className="dash-button" disabled={pending}>{pending ? "Παρακαλώ περιμένετε…" : children}</button>;
}
function PatientFields({ demo }: { demo: boolean }) {
  return <><label>Ονοματεπώνυμο<input name="full_name" autoComplete="name" required minLength={3} maxLength={150} placeholder={demo ? "π.χ. Νέος Δοκιμαστικός" : undefined} /></label><label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder={demo ? "patient@example.invalid" : "name@example.com"} /></label><label>Τηλέφωνο επικοινωνίας<input name="phone" type="tel" autoComplete="tel" required minLength={7} maxLength={40} placeholder={demo ? "0000000000" : undefined} /></label></>;
}
export function AccessRequestForm({ demo }: { demo: boolean }) {
  const [state, action] = useActionState(requestAccess, null);
  const [attempt, setAttempt] = useState(0);
  if (state?.success) return <Feedback state={state} />;
  return <form className={`${styles.form} auth-form`} action={form => { setAttempt(v => v + 1); action(form); }}>
    <PatientFields demo={demo} />
    <div hidden aria-hidden="true"><label>Website<input name="website" autoComplete="off" tabIndex={-1} /></label></div>
    <label className={styles.checkbox}><input type="checkbox" name="consent" required /><span>Διάβασα την <Link href="/privacy" className="underline">ενημέρωση απορρήτου</Link> για την επικοινωνία και τον έλεγχο πρόσβασης.</span></label>
    <BotProtection purpose="access" resetKey={attempt} /><Feedback state={state} /><Submit>Αποστολή αιτήματος πρόσβασης</Submit>
  </form>;
}
export function IssuePatientAccessForm({ demo }: { demo: boolean }) {
  const [state, action] = useActionState(approveAccess, null);
  return <form action={action} className={styles.form}><PatientFields demo={demo} /><label className={styles.checkbox}><input name="verified" type="checkbox" required />Ολοκλήρωσα την ταυτοποίηση και τον έλεγχο δικαιούχου σύμφωνα με τη διαδικασία του ΝΝΚ.</label><Feedback state={state} /><div><Submit>Έκδοση πρόσβασης και πρόσκληση</Submit></div></form>;
}
export function ReviewAccessForm({ id, approved = false }: { id: string; approved?: boolean }) {
  const [state, action] = useActionState(approved ? resendActivation : approveAccess, null);
  const [rejected, reject] = useActionState(rejectAccess, null);
  return <div className={styles.full}><form action={action} className={styles.form}><input type="hidden" name="request_id" value={id} />{!approved && <label className={styles.checkbox}><input name="verified" type="checkbox" required />Επαλήθευσα τα στοιχεία και την ιδιότητα δικαιούχου.</label>}<div><Submit>{approved ? "Αποστολή νέου συνδέσμου" : "Έγκριση και πρόσκληση"}</Submit></div><Feedback state={state} /></form>{!approved && <form action={reject} className="mt-4"><input type="hidden" name="request_id" value={id} /><button className="dash-button secondary" type="submit">Δεν εγκρίνεται</button><Feedback state={rejected} /></form>}</div>;
}
