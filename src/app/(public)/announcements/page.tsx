import type { Metadata } from "next";
import { AnnouncementsView } from "@/components/announcements/announcements-view";
import { HomeCta } from "@/components/home/home-cta";
import {
  ANNOUNCEMENT_CATEGORIES,
  ANNOUNCEMENT_SEED,
  type AnnouncementArticle,
} from "@/lib/content/announcements";
import { isSupabaseConfigured } from "@/lib/utils";
import { createClient } from "@/utils/supabase/server";

export const metadata: Metadata = {
  title: "Ανακοινώσεις",
};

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

  return data.map((row, index) => ({
    id: row.id,
    title: row.title,
    content: row.content,
    body: [{ type: "p" as const, text: row.content }],
    category: ANNOUNCEMENT_CATEGORIES[index % ANNOUNCEMENT_CATEGORIES.length],
    published_at: row.published_at ?? row.created_at,
    image: IMAGE_CYCLE[index % IMAGE_CYCLE.length],
    alt: row.title,
    featured: index === 0,
  }));
}

export default async function AnnouncementsPage() {
  const articles = await listArticles();

  return (
    <>
      <AnnouncementsView articles={articles} />
      <HomeCta />
    </>
  );
}
