import { requirePublishedCmsPage } from "@/lib/cms/client";
import { localizeMetadata } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { AnnouncementsView } from "@/components/announcements/announcements-view";
import { HomeCta } from "@/components/home/home-cta";
import { listPublicArticles } from "@/lib/queries/announcements";

const metadata: Metadata = { title: "Ανακοινώσεις" };

export default async function AnnouncementsPage() {
  await requirePublishedCmsPage();
  const articles = await listPublicArticles();

  return (
    <>
      <AnnouncementsView articles={articles} />
      <HomeCta />
    </>
  );
}

export async function generateMetadata() {
  return localizeMetadata(metadata);
}
