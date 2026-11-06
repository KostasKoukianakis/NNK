import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnnouncementArticleView } from "@/components/announcements/announcement-article-view";
import { HomeCta } from "@/components/home/home-cta";
import {
  ANNOUNCEMENT_CATEGORIES,
  ANNOUNCEMENT_SEED,
  getAnnouncementById,
  getNextAnnouncements,
  type AnnouncementArticle,
} from "@/lib/content/announcements";
import { isSupabaseConfigured } from "@/lib/utils";
import { createClient } from "@/utils/supabase/server";

const IMAGE_CYCLE = [
  "/images/news-1.avif",
  "/images/news-2.avif",
  "/images/news-3.avif",
  "/images/card-graph-1.avif",
  "/images/card-graph-2.avif",
  "/images/card-graph-3.avif",
  "/images/card-graph-4.avif",
] as const;

async function listArticles(): Promise<AnnouncementArticle[]> {
  if (!isSupabaseConfigured()) return ANNOUNCEMENT_SEED;

  const supabase = await createClient();
  const { data } = await supabase
    .from("announcements")
    .select("*")
    .not("published_at", "is", null)
    .order("published_at", { ascending: false });

  if (!data?.length) return ANNOUNCEMENT_SEED;

  return data.map((row, index) => {
    const category =
      ANNOUNCEMENT_CATEGORIES[index % ANNOUNCEMENT_CATEGORIES.length];
    return {
      id: row.id,
      title: row.title,
      content: row.content,
      body: [
        { type: "p" as const, text: row.content },
        { type: "h2" as const, text: "Λεπτομέρειες" },
        {
          type: "p" as const,
          text: "Για περισσότερες πληροφορίες επικοινωνήστε με τη γραμματεία του Ναυτικού Νοσοκομείου Κρήτης.",
        },
      ],
      category,
      published_at: row.published_at ?? row.created_at,
      image: IMAGE_CYCLE[index % IMAGE_CYCLE.length],
      alt: row.title,
      featured: index === 0,
    };
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const articles = await listArticles();
  const article = getAnnouncementById(id, articles);
  if (!article) return { title: "Ανακοίνωση" };
  return { title: article.title };
}

export default async function AnnouncementArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const articles = await listArticles();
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
