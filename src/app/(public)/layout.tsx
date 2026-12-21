
import { Text as T } from "@/components/i18n/locale-provider";
import type { ReactNode } from "react";
import { PublicContent } from "@/components/layout/room-footer-experience";
import { SiteHeader } from "@/components/layout/site-header";
import { SkipLink } from "@/components/layout/skip-link";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-1 flex-col">
      <SkipLink />
      <SiteHeader />
      <PublicContent>
        <T>{children}</T>
      </PublicContent>
    </div>
  );
}
