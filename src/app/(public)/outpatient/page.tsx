import { requirePublishedCmsPage } from "@/lib/cms/client";
import { localizeMetadata } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { OutpatientView } from "@/components/content/outpatient-view";

const metadata: Metadata = {
  title: "Εξωτερικά ιατρεία",
};

export default async function OutpatientPage() {
  await requirePublishedCmsPage();
  return <OutpatientView />;
}

export async function generateMetadata() {
  return localizeMetadata(metadata);
}
