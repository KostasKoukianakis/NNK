import { LocalizedLink as Link } from "@/components/i18n/localized";

import { Text as T } from "@/components/i18n/locale-provider";
import { LocalizedImage as Image } from "@/components/i18n/localized";
import type { InfoPageContent } from "@/lib/content/patient-pages";
import { formatPhoneHref } from "@/lib/utils";

export function HospitalContent({ content }: { content: InfoPageContent }) {
  return (
    <>
      {content.images?.length ? (
        <div className="mt-8 flex flex-wrap gap-6">
          {content.images.map((image) => (
            <figure key={image.src} className="max-w-sm">
              <Image src={image.src} alt={image.alt} width={700} height={500} className="h-auto w-full rounded-2xl" />
              <figcaption className="mt-2 text-sm text-white/70"><T>{image.alt}</T></figcaption>
            </figure>
          ))}
        </div>
      ) : null}
      {content.sections.map((section) => (
        <section key={section.title} className="mt-12 border-t border-white/15 pt-8">
          <h2 className="text-3xl"><T>{section.title}</T></h2>
          <div className="mt-4 max-w-prose space-y-4 text-lg text-white/85">
            {section.body?.map((paragraph) => <p key={paragraph}><T>{paragraph}</T></p>)}
          </div>
          {section.bullets ? (
            <ul className="mt-4 max-w-prose space-y-3 text-lg text-white/85">
              {section.bullets.map((item) => (
                <li key={item} className="flex gap-3">
                  <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-[1px] bg-white" />
                  <span><T>{item}</T></span>
                </li>
              ))}
            </ul>
          ) : null}
          {section.rows ? (
            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
              {section.rows.map((row) => (
                <div key={row.label}>
                  <dt className="text-sm text-white/65"><T>{row.label}</T></dt>
                  <dd className="mt-1 text-lg font-semibold">
                    {row.href || row.phone ? (
                      <Link className="underline-offset-4 hover:underline" href={row.href ?? formatPhoneHref(row.phone!)}><T>{row.value}</T></Link>
                    ) : <T>{row.value}</T>}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
        </section>
      ))}
    </>
  );
}
