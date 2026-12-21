import "server-only";
import { cache } from "react";
import { ANNOUNCEMENT_SEED, type AnnouncementArticle } from "@/lib/content/announcements";
import { isSupabaseConfigured } from "@/lib/utils";
import { createClient } from "@/utils/supabase/server";
import { ANNOUNCEMENT_IMAGES } from "./announcement-media";
import { cmsFetch, normalizeCmsMarkdown, usingStrapi } from "@/lib/cms/client";
import { cmsMediaUrl, type CmsMedia } from "@/lib/cms/types";

export const listPublicArticles = cache(async (): Promise<AnnouncementArticle[]> => {
  if (usingStrapi()) {
    const rows = await cmsFetch<{ id: string; title: string; titleEn?: string; content: string; contentEn?: string; body: string; bodyEn?: string; category: string; published_at: string; featured: boolean; image?: CmsMedia; originalImage?: string; alt: string }[]>("articles");
    return rows.map(row => ({ ...row, body: [], markdown: normalizeCmsMarkdown(row.body), image: row.image ? cmsMediaUrl(row.image.url) : row.originalImage || ANNOUNCEMENT_IMAGES[0].src, english: { title: row.titleEn, content: row.contentEn, markdown: row.bodyEn ? normalizeCmsMarkdown(row.bodyEn) : undefined } }));
  }
  if (!isSupabaseConfigured()) return ANNOUNCEMENT_SEED;
  const { data, error } = await (await createClient()).from("announcements").select("id,title,content,published_at,category,image_path")
    .not("published_at", "is", null).lte("published_at", new Date().toISOString()).order("published_at", { ascending: false });
  if (error) throw new Error("Δεν ήταν δυνατή η φόρτωση των ανακοινώσεων.");
  return (data ?? []).map((row, i) => ({
    id: row.id, title: row.title, content: row.content, published_at: row.published_at,
    category: row.category, image: ANNOUNCEMENT_IMAGES.some(image => image.src === row.image_path) ? row.image_path : ANNOUNCEMENT_IMAGES[0].src,
    alt: row.title, featured: i === 0,
    body: row.content.split(/\n\s*\n/).filter(Boolean).map((text: string) => ({ type: "p" as const, text })),
  }));
});
