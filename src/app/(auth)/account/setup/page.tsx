import { redirect } from "next/navigation";
import { requireAccount } from "@/lib/auth/session";
import { defaultHomeForRole } from "@/lib/auth/roles";
import { PasswordForm } from "@/components/auth/password-form";

export const metadata = { title: "Ενεργοποίηση λογαριασμού", robots: { index: false, follow: false } };
export default async function SetupPage() {
  const account = await requireAccount(["patient", "doctor", "admin"], { allowSetup: true });
  if (!account.needsPasswordSetup) redirect(defaultHomeForRole(account.role));
  return <><h1 className="text-4xl">Καλώς ήρθατε, {account.name}.</h1><p className="mt-4">Η πρόσβασή σας εγκρίθηκε από τη γραμματεία. Ορίστε τον προσωπικό σας κωδικό για να ενεργοποιήσετε τον λογαριασμό και να κλείσετε ραντεβού.</p><PasswordForm setup /></>;
}
