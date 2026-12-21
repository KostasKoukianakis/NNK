import { requirePublishedCmsPage } from "@/lib/cms/client";
import { redirect } from "next/navigation";

export default async function AboutPage() {
  await requirePublishedCmsPage();
  redirect("/hospital");
}
