import type { Metadata } from "next";
import { InfoPage } from "@/components/content/info-page";
import { PATIENT_PAGES } from "@/lib/content/patient-pages";

export const metadata: Metadata = {
  title: "Οδηγίες ασθενών",
};

export default function GuidelinesPage() {
  return <InfoPage content={PATIENT_PAGES.guidelines} />;
}
