import Link from "next/link";
import type { ReactNode } from "react";
import { PatientPageFrame } from "@/components/content/patient-page-frame";
import { buttonVariants, CtaLink } from "@/components/ui/button";
import { PAGE_WIDTH } from "@/components/ui/glass";
import { cn, formatPhoneHref } from "@/lib/utils";
import type { InfoPageContent, InfoSection } from "@/lib/content/patient-pages";

function SectionBlock({ section }: { section: InfoSection }) {
  return (
    <section className="border-t border-[var(--blue)]/12 pt-8">
      <h2 className="text-2xl font-medium tracking-[-0.01em] text-[var(--blue)] sm:text-3xl">
        {section.title}
      </h2>

      {section.body?.map((p) => (
        <p key={p} className="mt-4 max-w-prose text-lg text-[var(--blue)]/80">
          {p}
        </p>
      ))}

      {section.steps ? (
        <ol className="mt-5 max-w-prose list-decimal space-y-3 pl-5 text-lg text-[var(--blue)]/85">
          {section.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      ) : null}

      {section.bullets ? (
        <ul className="mt-5 max-w-prose space-y-3 text-lg text-[var(--blue)]/85">
          {section.bullets.map((item) => (
            <li key={item} className="flex gap-3">
              <span
                aria-hidden="true"
                className="mt-2.5 size-1.5 shrink-0 rounded-[1px] bg-[var(--blue)]"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : null}

      {section.cards ? (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {section.cards.map((card) => (
            <article key={card.title} className="border-t border-[var(--blue)]/15 pt-5">
              <h3 className="text-xl font-medium text-[var(--blue)]">{card.title}</h3>
              <p className="mt-3 text-[var(--blue)]/65">{card.body}</p>
            </article>
          ))}
        </div>
      ) : null}

      {section.rows ? (
        <dl className="mt-6 grid gap-3 sm:grid-cols-2">
          {section.rows.map((row) => (
            <div key={row.label} className="border-t border-[var(--blue)]/12 pt-4">
              <dt className="font-mono text-[0.7rem] uppercase tracking-[0.06em] text-[var(--blue)]/50">
                {row.label}
              </dt>
              <dd className="mt-1 text-xl font-medium text-[var(--blue)]">
                {row.href ? (
                  <a className="underline-offset-4 hover:underline" href={row.href}>
                    {row.value}
                  </a>
                ) : row.phone ? (
                  <a className="underline-offset-4 hover:underline" href={formatPhoneHref(row.phone)}>
                    {row.value}
                  </a>
                ) : (
                  row.value
                )}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}

      {section.chips ? (
        <ul className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {section.chips.map((chip) => (
            <li
              key={chip}
              className="border-t border-[var(--blue)]/12 px-1 py-3 text-[0.95em] font-medium text-[var(--blue)]"
            >
              {chip}
            </li>
          ))}
        </ul>
      ) : null}

      {section.note ? (
        <p className="mt-5 max-w-prose text-sm font-medium text-[var(--blue)]/55">{section.note}</p>
      ) : null}
    </section>
  );
}

export function InfoPage({
  content,
  children,
  className,
}: {
  content: InfoPageContent;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <PatientPageFrame>
      <div className={cn(PAGE_WIDTH, "py-10 sm:py-14", className)}>
        <p className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--blue)]/50">
          {content.eyebrow}
        </p>
        <h1 className="mt-3 text-5xl tracking-[-0.02em] text-[var(--blue)]">{content.title}</h1>

        <div className="mt-6 max-w-3xl space-y-4 text-lg text-[var(--blue)]/80">
          {content.lead.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>

        {content.sections.length > 0 ? (
          <div className="mt-12 space-y-10">
            {content.sections.map((section) => (
              <SectionBlock key={section.title} section={section} />
            ))}
          </div>
        ) : null}

        {content.links && content.links.length > 0 ? (
          <div
            className={cn(
              "flex flex-wrap items-center gap-x-6 gap-y-4 border-t border-[var(--blue)]/12 pt-10",
              content.sections.length > 0 || children ? "mt-12" : "mt-10",
            )}
          >
            {content.links.map((link, i) => {
              const external = link.href.startsWith("http");
              const useCta = i === 0 && !children;
              if (useCta && external) {
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      buttonVariants({ variant: "default", size: "default" }),
                      "gap-4 py-1.5 pl-5 pr-5 font-medium tracking-[-0.01em]",
                    )}
                  >
                    {link.label}
                  </a>
                );
              }
              if (useCta) {
                return (
                  <CtaLink key={link.href} href={link.href} variant="default">
                    {link.label}
                  </CtaLink>
                );
              }
              if (external) {
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center font-medium text-[var(--blue)] underline-offset-4 hover:underline"
                  >
                    {link.label}
                  </a>
                );
              }
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="inline-flex items-center font-medium text-[var(--blue)] underline-offset-4 hover:underline"
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        ) : null}

        {children}
      </div>
    </PatientPageFrame>
  );
}
