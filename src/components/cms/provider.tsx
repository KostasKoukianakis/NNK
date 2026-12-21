'use client';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { EMPTY_CMS_CONTENT, cmsMediaUrl, type CmsContent } from '@/lib/cms/types';
const Context = createContext<CmsContent>(EMPTY_CMS_CONTENT);
export function CmsProvider({ children, initial, initialPath, enabled }: { children: ReactNode; initial: CmsContent; initialPath: string; enabled: boolean }) {
  const path = usePathname();
  const [snapshot, setSnapshot] = useState({ path: initialPath, content: initial });
  useEffect(() => {
    if (!enabled || snapshot.path === path) return;
    const controller = new AbortController();
    fetch(`/api/cms/content?path=${encodeURIComponent(path)}`, { signal: controller.signal, cache: 'no-store' })
      .then(async r => { if (!r.ok) throw new Error('CMS unavailable'); return r.json() as Promise<CmsContent>; })
      .then(content => setSnapshot({ path, content }))
      .catch(() => { /* Keep shared content; page overrides must not leak between routes. */ });
    return () => controller.abort();
  }, [enabled, path, snapshot.path]);
  return <Context.Provider value={snapshot.path === path ? snapshot.content : EMPTY_CMS_CONTENT}>{children}</Context.Provider>;
}
export const useCms = () => useContext(Context);
export function useCmsMedia(source: string) {
  const file = useCms().media[source];
  return file ? cmsMediaUrl(file.url) || source : source;
}
export function useCmsResolver() {
  const content = useCms();
  return (source: string) => content.media[source] ? cmsMediaUrl(content.media[source].url) || source : source;
}
