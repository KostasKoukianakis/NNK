import { requirePublishedCmsPage } from "@/lib/cms/client";
import { localizeMetadata } from "@/lib/i18n/server";

import type { Metadata } from "next";
import { MedicalDirectory } from "@/components/organization/medical-directory";
import { listDepartments } from "@/lib/queries/catalog";

const metadata: Metadata = {
  title: "Κλινικές και τμήματα",
};

export default async function DepartmentsPage() {
  await requirePublishedCmsPage();
  const departments = await listDepartments();

  return <MedicalDirectory departments={departments} />;
}

export async function generateMetadata() {
  return localizeMetadata(metadata);
}
