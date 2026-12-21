import { requirePublishedCmsPage } from "@/lib/cms/client";
import { localizeMetadata } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClinicView } from "@/components/organization/clinic-view";
import { HyperbaricBlueprint } from "@/components/organization/hyperbaric-blueprint";
import { CLINIC_PAGES } from "@/lib/content/hospital-services";
import { getDepartmentBySlug } from "@/lib/queries/catalog";

interface DepartmentPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return Object.keys(CLINIC_PAGES).map((slug) => ({ slug }));
}

async function getPageMetadata({ params }: DepartmentPageProps): Promise<Metadata> {
  const { slug } = await params;
  const department = await getDepartmentBySlug(slug);
  if (!department) return { title: "Κλινική" };
  return { title: department.name, description: department.description };
}

export default async function DepartmentPage({ params }: DepartmentPageProps) {
  await requirePublishedCmsPage();
  const { slug } = await params;
  const department = await getDepartmentBySlug(slug);
  if (!department) notFound();
  const content = CLINIC_PAGES[slug];
  if (slug === "ypervariki") return <HyperbaricBlueprint department={department} content={content} />;
  return <ClinicView department={department} content={content} />;
}

export async function generateMetadata(props: DepartmentPageProps): Promise<Metadata> {
  return localizeMetadata(await getPageMetadata(props));
}
