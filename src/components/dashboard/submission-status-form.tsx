"use client";

import { useActionState } from "react";
import { updateSubmissionStatus } from "@/lib/actions/submissions";
import { SUBMISSION_STATUSES, type SubmissionStatus } from "@/lib/validations/feedback";
import styles from "./dashboard.module.css";

export function SubmissionStatusForm({ id, status }: { id: string; status: SubmissionStatus }) {
  const [state, action, pending] = useActionState(updateSubmissionStatus, null);
  return <form action={action} className={styles.form}>
    <input type="hidden" name="id" value={id} />
    <label>Κατάσταση<select name="status" defaultValue={status} disabled={pending}>{Object.entries(SUBMISSION_STATUSES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
    <div><button className="dash-button" disabled={pending}>{pending ? "Αποθήκευση…" : "Ενημέρωση κατάστασης"}</button></div>
    {state?.error && <p className={styles.error} role="alert">{state.error}</p>}
    {state?.success && <p className={styles.success} role="status">{state.success}</p>}
  </form>;
}
