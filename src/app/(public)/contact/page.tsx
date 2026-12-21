import { requirePublishedCmsPage } from "@/lib/cms/client";
import { localizeMetadata } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { ContactView } from "@/components/contact/contact-view";

const metadata: Metadata = {
  title: "Επικοινωνία",
};

export default async function ContactPage() {
  await requirePublishedCmsPage();
  return (
    <ContactView />
  );
}

export async function generateMetadata() {
  return localizeMetadata(metadata);
}
