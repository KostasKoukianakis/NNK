import { requirePublishedCmsPage } from "@/lib/cms/client";
import { localizeMetadata } from "@/lib/i18n/server";

import type { Metadata } from "next";
import { HomeCta } from "@/components/home/home-cta";
import { OrganizationExplorer } from "@/components/organization/organization-explorer";
import { PixelTransition } from "@/components/visual/pixel-transition";
import styles from "@/components/organization/organization-blueprint.module.css";
import { buildOrganogram } from "@/lib/content/organogram";

const metadata: Metadata = {
  title: "Οργανόγραμμα",
};

export default async function OrganizationPage() {
  await requirePublishedCmsPage();
  const tree = buildOrganogram();

  return (
    <>
      <OrganizationExplorer root={tree} />

      <div className={styles.sectionTransition}>
        <PixelTransition
          triggerId="organization-structure"
          targetId="cta"
          from="#044ab3"
          to="#dceafb"
          accent="#a5c8f2"
          seed={218}
          className={styles.sectionPixels}
        />
      </div>

      <div className={styles.ctaBlend}>
        <HomeCta eager />
      </div>
    </>
  );
}

export async function generateMetadata() {
  return localizeMetadata(metadata);
}
