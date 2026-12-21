import { requireAccount } from "@/lib/auth/session";
import { DashboardHeading, DashboardShell } from "@/components/dashboard/shell";
import { PasswordForm } from "@/components/auth/password-form";
import styles from "@/components/dashboard/dashboard.module.css";

export const metadata = { title: "Ασφάλεια λογαριασμού", robots: { index: false, follow: false } };
export default async function SecurityPage() {
  const account = await requireAccount();
  return <DashboardShell account={account}><DashboardHeading label="Ο λογαριασμός σας" title="Ασφάλεια λογαριασμού"><p>Ο προσωπικός κωδικός είναι γνωστός μόνο σε εσάς.</p></DashboardHeading><section className={`${styles.panel} max-w-xl`}><h2>Αλλαγή κωδικού</h2><PasswordForm /></section></DashboardShell>;
}
