import type { Metadata } from "next";
import { InfoPage } from "@/components/content/info-page";
import { PATIENT_PAGES } from "@/lib/content/patient-pages";

export const metadata: Metadata = {
  title: "Πρόσβαση",
};

export default function AccessPage() {
  return <InfoPage content={PATIENT_PAGES.access} />;
}
