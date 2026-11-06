import type { Metadata } from "next";
import { InfoPage } from "@/components/content/info-page";
import { PATIENT_PAGES } from "@/lib/content/patient-pages";

export const metadata: Metadata = {
  title: "Τηλεφωνικός κατάλογος",
};

export default function PhonesPage() {
  return <InfoPage content={PATIENT_PAGES.phones} />;
}
