import { requirePublishedCmsPage } from "@/lib/cms/client";
import type { Metadata } from "next";
import { localizeMetadata } from "@/lib/i18n/server";
import { HospitalAbout } from "@/components/content/hospital-about";
import "@/components/content/hospital-about.css";

const metadata: Metadata = {
  title: "Νοσοκομείο",
  alternates: { canonical: "/hospital" },
};

export default async function HospitalPage() {
  await requirePublishedCmsPage();
  return <HospitalAbout />;
}

export async function generateMetadata() {
  return localizeMetadata(metadata);
}
