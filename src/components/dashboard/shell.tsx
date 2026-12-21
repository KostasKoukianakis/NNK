import type { ReactNode } from "react";
import { existsSync } from "node:fs";
import { join } from "node:path";
import type { UserRole } from "@/types/database";
import styles from "./dashboard.module.css";
import { DashboardFrame } from "./frame";

export function DashboardShell({ account, children }: { account: { name: string; role: UserRole }; children: ReactNode }) {
  const artwork = {
    heart: existsSync(join(process.cwd(), "public/images/dashboard/Translucent Blue Glass Heart.webp")),
    figure: existsSync(join(process.cwd(), "public/images/dashboard/Translucent Anatomical Mannequin Bust.webp")),
  };
  return <DashboardFrame account={account} demo={process.env.NNK_DEMO_MODE === "true"} artwork={artwork}>{children}</DashboardFrame>;
}

export function DashboardHeading({ label, title, children }: { label: string; title: string; children?: ReactNode }) {
  return <div className={styles.heading}><p>{label}</p><h1>{title}</h1>{children && <div>{children}</div>}</div>;
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <p className={styles.empty}>{children}</p>;
}

export function Feedback({ state }: { state: { error?: string; success?: string } | null }) {
  return state?.error ? <p className={styles.error} role="alert">{state.error}</p> : state?.success ? <p className={styles.success} role="status">{state.success}</p> : null;
}
