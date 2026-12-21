import { LocalizedLink as CmsLink } from "@/components/i18n/localized";

import { Text as T } from "@/components/i18n/locale-provider";
export function SkipLink() {
  return (
    <CmsLink
      href="#main-content"
      className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-[var(--primary)] focus:px-4 focus:py-2 focus:text-white"
    ><T>{"Μετάβαση στο περιεχόμενο"}</T></CmsLink>
  );
}
