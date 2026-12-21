"use client";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { changePassword, setInitialPassword } from "@/lib/actions/password";
import styles from "@/components/dashboard/dashboard.module.css";

function Submit({ setup }: { setup: boolean }) {
  const { pending } = useFormStatus();
  return <button className="dash-button" type="submit" disabled={pending}>{pending ? "Αποθήκευση…" : setup ? "Ενεργοποίηση λογαριασμού" : "Αλλαγή κωδικού"}</button>;
}
export function PasswordForm({ setup = false }: { setup?: boolean }) {
  const [state, action] = useActionState(setup ? setInitialPassword : changePassword, null);
  return <form action={action} className={`${styles.form} auth-form mt-7`}>{!setup && <label>Τρέχων κωδικός<input name="current_password" type="password" autoComplete="current-password" required minLength={8} maxLength={128} /></label>}<label>{setup ? "Ο προσωπικός σας κωδικός" : "Νέος κωδικός"}<input type="password" name="password" autoComplete="new-password" minLength={12} maxLength={128} required /></label><label>Επανάληψη κωδικού<input type="password" name="confirm" autoComplete="new-password" required minLength={12} maxLength={128} /></label><p className={styles.hint}>Τουλάχιστον 12 χαρακτήρες. Χρησιμοποιήστε έναν μοναδικό κωδικό ή μια φράση που θυμάστε εύκολα.</p>{state?.error && <p className={styles.error} role="alert">{state.error}</p>}{state?.success && <p className={styles.success} role="status">{state.success}</p>}<div><Submit setup={setup} /></div></form>;
}
