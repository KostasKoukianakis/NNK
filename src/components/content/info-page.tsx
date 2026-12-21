import type { ReactNode } from "react";
import { PatientView } from "@/components/patients/patient-view";
import type { InfoPageContent } from "@/lib/content/patient-pages";

export function InfoPage({ content, children, className }: {
  content: InfoPageContent;
  children?: ReactNode;
  className?: string;
}) {
  return <PatientView content={content} className={className}>{children}</PatientView>;
}
