import { requirePublishedCmsPage } from "@/lib/cms/client";
import { permanentRedirect } from "next/navigation";

export default async function HistoryPage() {
  await requirePublishedCmsPage();
  permanentRedirect("/hospital");
}
