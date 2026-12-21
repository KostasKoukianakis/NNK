import 'server-only';
import { cache } from 'react';
import { headers } from 'next/headers';
import { EMPTY_CMS_CONTENT, cmsMediaUrl, type CmsContent } from './types';
export const usingStrapi = () => process.env.NNK_BACKEND === 'strapi';
export function cmsOrigin() {
  const value = process.env.STRAPI_URL;
  if (!value) throw new Error('STRAPI_URL is required');
  const url = new URL(value);
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) throw new Error('Invalid CMS URL');
  return url.origin;
}
export async function cmsFetch<T>(path: string, data?: unknown): Promise<T> {
  const secret = process.env.NNK_STRAPI_INTEGRATION_SECRET;
  if (data !== undefined && (!secret || secret.length < 32)) throw new Error('CMS integration secret unavailable');
  const response = await fetch(`${cmsOrigin()}/api/website/${path}`, {
    method: data === undefined ? 'GET' : 'POST',
    headers: data === undefined ? {} : { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' },
    body: data === undefined ? undefined : JSON.stringify(data),
    cache: 'no-store', signal: AbortSignal.timeout(15000),
  });
  if (response.status === 409) throw new Error('submission_conflict');
  if (!response.ok) throw new Error('CMS unavailable');
  return response.json();
}
export function normalizeCmsMarkdown(markdown: string) {
  const origins = new Set([cmsOrigin()]);
  if (process.env.STRAPI_ADMIN_URL) origins.add(new URL(process.env.STRAPI_ADMIN_URL).origin);
  return markdown.replace(/(!\[[^\]]*\]\()([^\s)]+)([^)]*\))/g, (whole, start: string, target: string, end: string) => {
    try {
      const url = new URL(target, cmsOrigin());
      const local = origins.has(url.origin) ? cmsMediaUrl(url.pathname) : '';
      return local ? `${start}${local}${end}` : whole;
    } catch { return whole; }
  });
}
export const getCmsContent = cache(async (path: string): Promise<CmsContent> => {
  if (!usingStrapi()) return EMPTY_CMS_CONTENT;
  const content = await cmsFetch<CmsContent>(`content?path=${encodeURIComponent(path)}`);
  if (content.page) content.page.sections = content.page.sections.map(section => ({ ...section, body: section.body ? normalizeCmsMarkdown(section.body) : section.body }));
  return content;
});
export async function getCurrentCmsContent() {
  return getCmsContent((await headers()).get('x-nnk-pathname') || '/');
}
export async function requirePublishedCmsPage() {
  if (!usingStrapi()) return;
  const path = (await headers()).get('x-nnk-pathname') || '/';
  if (/^\/(announcements|departments)\//.test(path)) return;
  if (!(await getCmsContent(path)).page) {
    const { notFound } = await import('next/navigation');
    notFound();
  }
}
