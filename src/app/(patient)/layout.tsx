import type { ReactNode } from "react";
import { requireAccount } from "@/lib/auth/session";
import { DashboardShell } from "@/components/dashboard/shell";

export default async function PatientLayout({ children }: { children: ReactNode }) {
  const account = await requireAccount(["patient"]);
  return <DashboardShell account={account}>{children}</DashboardShell>;
}
