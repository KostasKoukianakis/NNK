import type { Metadata } from "next";
import { InfoPage } from "@/components/content/info-page";
import { PATIENT_PAGES } from "@/lib/content/patient-pages";

export const metadata: Metadata = {
  title: "Δικαιώματα ασθενών",
};

export default function RightsPage() {
  return <InfoPage content={PATIENT_PAGES.rights} />;
}
