import { getCmsContent, usingStrapi, requirePublishedCmsPage } from "@/lib/cms/client";
import { localizeMetadata } from "@/lib/i18n/server";

import { Text as T } from "@/components/i18n/locale-provider";
import { Localized } from "@/components/i18n/localized";
import type { Metadata } from "next";
import { LocalizedLink as Link } from "@/components/i18n/localized";
import { notFound, redirect } from "next/navigation";
import { HospitalContent } from "@/components/content/hospital-content";
import { PyeView } from "@/components/content/pye-view";
import { FinanceView } from "@/components/content/finance-view";
import { NursingView } from "@/components/content/nursing-view";
import { PharmacyRoomView } from "@/components/organization/pharmacy-room-view";
import { OrganizationServiceView } from "@/components/organization/organization-service-view";
import { OrganizationSectorView } from "@/components/organization/clinic-view";
import { SERVICE_DESIGNS, SECTOR_DESIGNS } from "@/components/organization/service-design";
import { listDepartments } from "@/lib/queries/catalog";
import { SERVICE_PAGES } from "@/lib/content/hospital-services";
import { InfoPage } from "@/components/content/info-page";
import { PatientOverview } from "@/components/patients/patient-view";
import { StepForm } from "@/components/forms/step-form";
import { PageShell } from "@/components/ui/glass";
import { getFeedbackFormByPath } from "@/lib/content/feedback-forms";
import { getPatientPageByPath } from "@/lib/content/patient-pages";
import { findPage, flattenMenu } from "@/lib/content/site-map";

interface PageProps {
  params: Promise<{ slug: string[] }>;
}

export function generateStaticParams() {
  return flattenMenu()
    .filter((page) => page.url.startsWith("/p/"))
    .map((page) => ({ slug: page.path }));
}

async function getPageMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const rich = SERVICE_PAGES[slug.join("/")] ?? getPatientPageByPath(slug);
  if (rich) return { title: rich.title };
  const page = findPage(slug);
  return { title: page?.title ?? "Σελίδα" };
}

export default async function MappedPage({ params }: PageProps) {
  await requirePublishedCmsPage();
  const { slug } = await params;
  if (slug.join("/") === "asthenis/chartis") redirect("/access#patient-access-2");
  const page = findPage(slug);

  if (!page) {
    const managed = usingStrapi() ? (await getCmsContent(`/p/${slug.join("/")}`)).page : null;
    if (!managed) notFound();
    return <PageShell wide><h1 className="mt-12 text-5xl"><T>{managed.title}</T></h1></PageShell>;
  }

  if (page.url !== `/p/${slug.join("/")}`) {
    redirect(page.url);
  }

  const service = SERVICE_PAGES[slug.join("/")];
  const rich = getPatientPageByPath(slug);
  const form = getFeedbackFormByPath(slug);

  if (slug.join("/") === "pye" && service) {
    return <PyeView content={service} />;
  }

  if (slug.join("/") === "organosi/oikonomiki") {
    return <FinanceView page={page} />;
  }

  if (slug.join("/") === "organosi/nosileftiki" && service) {
    return <NursingView content={service} />;
  }

  if (slug.join("/") === "organosi/farmakeftiki/nosokomeiako" && service) {
    return <PharmacyRoomView content={service} />;
  }

  if (SERVICE_DESIGNS[slug.join("/")]) {
    return <OrganizationServiceView page={page} content={service} />;
  }

  if (SECTOR_DESIGNS[slug.join("/")]) {
    return <OrganizationSectorView path={slug.join("/")} departments={await listDepartments()} />;
  }

  if (rich) {
    return (
      <InfoPage content={rich}>
        {form ? <StepForm form={form} /> : null}
      </InfoPage>
    );
  }

  const crumbs = page.path.slice(0, -1).map((_, index) => {
    const path = page.path.slice(0, index + 1);
    const ancestor = findPage(path);
    return ancestor ? { title: ancestor.title, url: ancestor.url } : null;
  });

  if (slug[0] === "asthenis") {
    return <PatientOverview page={page} />;
  }

  return (
    <PageShell wide>
      <Localized as="nav" aria-label="Διαδρομή" className="text-sm text-white/55">
        <ol className="flex flex-wrap gap-x-2 gap-y-1">
          <li>
            <Link className="underline-offset-2 hover:underline" href="/"><T>{"Αρχική"}</T></Link>
          </li>
          {crumbs.map((crumb) =>
            crumb ? (
              <li key={crumb.url}>
                <span aria-hidden="true"> / </span>
                <Link className="underline-offset-2 hover:underline" href={crumb.url}>
                  <T>{crumb.title}</T>
                </Link>
              </li>
            ) : null,
          )}
        </ol>
      </Localized>
      <p className="mt-6 font-mono text-xs uppercase tracking-[0.08em] text-white/55"><T>{"Ναυτικό Νοσοκομείο Κρήτης"}</T></p>
      <h1 className="mt-3 text-5xl tracking-[-0.02em]"><T>{page.title}</T></h1>
      <div className="mt-6 max-w-prose space-y-4 text-lg text-white/85">
        {(service?.lead ?? page.body).map((paragraph) => (
          <p key={paragraph}><T>{paragraph}</T></p>
        ))}
      </div>
      {service ? <HospitalContent content={service} /> : null}
      {page.children.length > 0 ? (
        <ul className="mt-12 grid gap-4 border-t border-white/15 pt-10 sm:grid-cols-2">
          {page.children.map((child) => (
            <li key={child.path.join("/")}>
              <Link
                href={child.url}
                className="block border-t border-white/20 pt-5 text-xl font-medium underline-offset-4 hover:underline"
              >
                <T>{child.title}</T>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </PageShell>
  );
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  return localizeMetadata(await getPageMetadata(props));
}
