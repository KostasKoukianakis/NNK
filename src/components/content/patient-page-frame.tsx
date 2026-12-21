
import { Text as T } from "@/components/i18n/locale-provider";
import type { ReactNode } from "react";

/** White canvas for patient («Για τον ασθενή») subpages. */
export function PatientPageFrame({ children }: { children: ReactNode }) {
  return <div className="patient-page flex-1 bg-white text-[var(--blue)]"><T>{children}</T></div>;
}
