'use client';
import { useCms } from './provider';
import { CmsMarkdown } from './markdown';
import { cmsMediaUrl } from '@/lib/cms/types';
import { LocalizedImage } from '@/components/i18n/localized';
import { Text } from '@/components/i18n/locale-provider';
export function CmsSections() {
  const { page } = useCms();
  if (!page?.sections?.length) return null;
  return <div className="bg-white px-6 py-16 text-[var(--blue)]"><div className="mx-auto max-w-6xl space-y-16">{page.sections.map((section,index) => <section key={index}>
    {section.title && <h2 className="mb-6 text-3xl"><Text>{section.title}</Text></h2>}
    {section.body && <div className="max-w-prose space-y-5"><CmsMarkdown>{section.body}</CmsMarkdown></div>}
    {section.image && <LocalizedImage src={cmsMediaUrl(section.image.url)} alt={section.imageAlt || ''} width={section.image.width || 1280} height={section.image.height || 720} className="mt-8 h-auto w-full" />}
  </section>)}</div></div>;
}
