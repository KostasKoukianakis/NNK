import { PatientView } from "@/components/patients/patient-view";
import { PATIENT_PAGES } from "@/lib/content/patient-pages";

export function OutpatientView() {
  return <PatientView content={{
    ...PATIENT_PAGES.outpatient,
    links: [...PATIENT_PAGES.outpatient.links, { href: "/phones", label: "Τηλέφωνα" }],
  }} />;
}
