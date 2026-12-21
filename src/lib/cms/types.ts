export type CmsMedia = { url: string; alt?: string; width?: number; height?: number; changed?: boolean; mime?: string };
export type CmsContent = {
  texts: Record<string, { el: string; en: string }>;
  media: Record<string, CmsMedia>;
  links: Record<string, string>;
  page: { title: string; seoTitle?: string; seoDescription?: string; sections: { title?: string; body?: string; image?: CmsMedia; imageAlt?: string }[] } | null;
  settings: { name: string; email?: string; phone?: string; appointmentsPhone?: string; emergencyPhone?: string; secretariatHours?: string; postalCode?: string; address?: string; bookingUrl?: string; registrationUrl?: string; navigation?: { label: string; href: string }[]; footer?: { label: string; href: string }[] } | null;
};
export const EMPTY_CMS_CONTENT: CmsContent = { texts: {}, media: {}, links: {}, page: null, settings: null };
export function cmsMediaUrl(url: string) {
  // Only Strapi's local upload provider is exposed through the public media proxy.
  return /^\/uploads\/[\w./-]+$/.test(url) && !url.includes('..') ? `/api/cms/media${url}` : '';
}
