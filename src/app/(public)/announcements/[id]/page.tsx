import { requirePublishedCmsPage } from "@/lib/cms/client";
import { localizeMetadata } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnnouncementArticleView } from "@/components/announcements/announcement-article-view";
import { HomeCta } from "@/components/home/home-cta";
import { getAnnouncementById, getNextAnnouncements } from "@/lib/content/announcements";
import { listPublicArticles } from "@/lib/queries/announcements";

async function getPageMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const articles = await listPublicArticles();
  const article = getAnnouncementById(id, articles);
  if (!article) return { title: "Ανακοίνωση" };
  return { title: article.title };
}

export default async function AnnouncementArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePublishedCmsPage();
  const { id } = await params;
  const articles = await listPublicArticles();
  const article = getAnnouncementById(id, articles);
  if (!article) notFound();

  const nextArticles = getNextAnnouncements(article.id, articles, 2);

  return (
    <>
      <AnnouncementArticleView article={article} nextArticles={nextArticles} />
      <HomeCta />
    </>
  );
}

export async function generateMetadata(props: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  return localizeMetadata(await getPageMetadata(props));
}
