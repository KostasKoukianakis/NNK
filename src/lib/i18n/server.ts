import "server-only";
import { cookies } from "next/headers";
import type { Metadata } from "next";
import { LOCALE_COOKIE, resolveLocale, translate } from "./translate";
import { getCurrentCmsContent, usingStrapi } from "@/lib/cms/client";

export async function getLocale() {
  return resolveLocale((await cookies()).get(LOCALE_COOKIE)?.value);
}

export async function localizeMetadata(metadata: Metadata): Promise<Metadata> {
  const locale = await getLocale();
  const cms = usingStrapi() ? await getCurrentCmsContent() : null;
  const title = cms?.page?.seoTitle || metadata.title;
  const description = cms?.page?.seoDescription || metadata.description;
  const localize = (value: string) => cms?.texts[value.replace(/\s+/g, " ").trim()]?.[locale] ?? translate(value, locale);
  return {
    ...metadata,
    title: typeof title === "string" ? localize(title) : title && "default" in title
      ? { ...title, default: localize(title.default), template: title.template ? localize(title.template) : title.template }
      : title,
    description: description ? localize(description) : description,
  };
}
