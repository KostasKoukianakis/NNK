import { requirePublishedCmsPage } from "@/lib/cms/client";
import { LocalizedLink as CmsLink } from "@/components/i18n/localized";
import { localizeMetadata } from "@/lib/i18n/server";

import { Text as T } from "@/components/i18n/locale-provider";
import type { Metadata } from "next";
import { HOSPITAL } from "@/lib/constants";
import { formatPhoneHref } from "@/lib/utils";
import { PageShell } from "@/components/ui/glass";

const metadata: Metadata = {
  title: "Επείγοντα",
};

export default async function EmergencyPage() {
  await requirePublishedCmsPage();
  return (
    <PageShell>
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <p className="font-semibold text-[var(--emergency)]"><T>{"ΤΕΠ · 24 ώρες"}</T></p>
          <h1 className="mt-2 text-5xl"><T>{"Επείγοντα περιστατικά"}</T></h1>
          <p className="mt-4 max-w-prose text-lg"><T>{"Το ιατρείο επειγόντων λειτουργεί συνεχώς. Καλέστε πριν την άφιξη όταν είναι ασφαλές."}</T></p>
          <p className="mt-8 font-[family-name:var(--font-display)] text-4xl">
            <CmsLink href={formatPhoneHref(HOSPITAL.phones.emergency[0])}>
              <T>{HOSPITAL.phones.emergency[0]}</T>
            </CmsLink>
          </p>
          <p className="mt-2 text-lg"><T>{"Εναλλακτικά"}</T><T>{" "}</T>
            <CmsLink href={formatPhoneHref(HOSPITAL.phones.emergency[1])}>
              <T>{HOSPITAL.phones.emergency[1]}</T>
            </CmsLink>
          </p>
        </div>
        <div>
          <h2 className="text-3xl"><T>{"Καταδυτικά ατυχήματα"}</T></h2>
          <p className="mt-3 max-w-prose text-lg"><T>{"Το τμήμα καταδυτικής και υπερβαρικής ιατρικής δέχεται περιστατικά στον νότιο ελλαδικό χώρο όλο το εικοσιτετράωρο. Τηλέφωνο τμήματος"}</T><T>{" "}</T>
            <CmsLink href={formatPhoneHref(HOSPITAL.phones.hyperbaric)}><T>{HOSPITAL.phones.hyperbaric}</T></CmsLink>.
          </p>
        </div>
      </div>
    </PageShell>
  );
}

export async function generateMetadata() {
  return localizeMetadata(metadata);
}
