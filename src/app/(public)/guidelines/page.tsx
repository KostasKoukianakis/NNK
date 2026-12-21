import { requirePublishedCmsPage } from "@/lib/cms/client";
import { localizeMetadata } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { InfoPage } from "@/components/content/info-page";
import { PATIENT_PAGES } from "@/lib/content/patient-pages";

const metadata: Metadata = {
  title: "Οδηγίες ασθενών",
};

export default async function GuidelinesPage() {
  await requirePublishedCmsPage();
  return <InfoPage content={PATIENT_PAGES.guidelines} />;
}

export async function generateMetadata() {
  return localizeMetadata(metadata);
}
