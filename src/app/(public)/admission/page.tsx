import { requirePublishedCmsPage } from "@/lib/cms/client";
import { localizeMetadata } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { InfoPage } from "@/components/content/info-page";
import { PATIENT_PAGES } from "@/lib/content/patient-pages";

const metadata: Metadata = {
  title: "Εισαγωγή και εξιτήριο",
};

export default async function AdmissionPage() {
  await requirePublishedCmsPage();
  return <InfoPage content={PATIENT_PAGES.admission} />;
}

export async function generateMetadata() {
  return localizeMetadata(metadata);
}
