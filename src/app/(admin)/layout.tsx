import type { ReactNode } from "react";
import { requireAccount } from "@/lib/auth/session";
import { DashboardShell } from "@/components/dashboard/shell";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const account = await requireAccount(["admin", "doctor"]);
  return <DashboardShell account={account}>{children}</DashboardShell>;
}
