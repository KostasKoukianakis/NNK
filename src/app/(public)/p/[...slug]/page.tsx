import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { InfoPage } from "@/components/content/info-page";
import { PatientPageFrame } from "@/components/content/patient-page-frame";
import { StepForm } from "@/components/forms/step-form";
import { PAGE_WIDTH, PageShell } from "@/components/ui/glass";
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

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const rich = getPatientPageByPath(slug);
  if (rich) return { title: rich.title };
  const page = findPage(slug);
  return { title: page?.title ?? "Σελίδα" };
}

export default async function MappedPage({ params }: PageProps) {
  const { slug } = await params;
  const page = findPage(slug);

  if (!page) {
    notFound();
  }

  if (page.url !== `/p/${slug.join("/")}`) {
    redirect(page.url);
  }

  const rich = getPatientPageByPath(slug);
  const form = getFeedbackFormByPath(slug);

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
    return (
      <PatientPageFrame>
        <div className={`${PAGE_WIDTH} py-10 sm:py-14`}>
          <nav aria-label="Διαδρομή" className="text-sm text-[var(--blue)]/50">
            <ol className="flex flex-wrap gap-x-2 gap-y-1">
              <li>
                <Link className="underline-offset-2 hover:underline" href="/">
                  Αρχική
                </Link>
              </li>
              {crumbs.map((crumb) =>
                crumb ? (
                  <li key={crumb.url}>
                    <span aria-hidden="true"> / </span>
                    <Link className="underline-offset-2 hover:underline" href={crumb.url}>
                      {crumb.title}
                    </Link>
                  </li>
                ) : null,
              )}
            </ol>
          </nav>
          <p className="mt-6 font-mono text-xs uppercase tracking-[0.08em] text-[var(--blue)]/50">
            Για τον ασθενή
          </p>
          <h1 className="mt-3 text-5xl tracking-[-0.02em] text-[var(--blue)]">{page.title}</h1>
          <div className="mt-6 max-w-prose space-y-4 text-lg text-[var(--blue)]/80">
            {page.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          {page.children.length > 0 ? (
            <ul className="mt-12 grid gap-4 border-t border-[var(--blue)]/12 pt-10 sm:grid-cols-2">
              {page.children.map((child) => (
                <li key={child.path.join("/")}>
                  <Link
                    href={child.url}
                    className="block border-t border-[var(--blue)]/15 pt-5 text-xl font-medium text-[var(--blue)] underline-offset-4 hover:underline"
                  >
                    {child.title}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </PatientPageFrame>
    );
  }

  return (
    <PageShell wide>
      <nav aria-label="Διαδρομή" className="text-sm text-white/55">
        <ol className="flex flex-wrap gap-x-2 gap-y-1">
          <li>
            <Link className="underline-offset-2 hover:underline" href="/">
              Αρχική
            </Link>
          </li>
          {crumbs.map((crumb) =>
            crumb ? (
              <li key={crumb.url}>
                <span aria-hidden="true"> / </span>
                <Link className="underline-offset-2 hover:underline" href={crumb.url}>
                  {crumb.title}
                </Link>
              </li>
            ) : null,
          )}
        </ol>
      </nav>
      <p className="mt-6 font-mono text-xs uppercase tracking-[0.08em] text-white/55">Για τον ασθενή</p>
      <h1 className="mt-3 text-5xl tracking-[-0.02em]">{page.title}</h1>
      <div className="mt-6 max-w-prose space-y-4 text-lg text-white/85">
        {page.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      {page.children.length > 0 ? (
        <ul className="mt-12 grid gap-4 border-t border-white/15 pt-10 sm:grid-cols-2">
          {page.children.map((child) => (
            <li key={child.path.join("/")}>
              <Link
                href={child.url}
                className="block border-t border-white/20 pt-5 text-xl font-medium underline-offset-4 hover:underline"
              >
                {child.title}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </PageShell>
  );
}
