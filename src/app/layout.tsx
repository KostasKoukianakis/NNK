import type { Metadata } from "next";
import localFont from "next/font/local";
import { QueryProvider } from "@/components/providers/query-provider";
import { SmoothScroll } from "@/components/providers/smooth-scroll";
import { HOSPITAL } from "@/lib/constants";
import { LocaleProvider } from "@/components/i18n/locale-provider";
import { getLocale, localizeMetadata } from "@/lib/i18n/server";
import { cookies, headers } from "next/headers";
import { CmsProvider } from "@/components/cms/provider";
import { getCurrentCmsContent, usingStrapi } from "@/lib/cms/client";
import { CONSENT_COOKIE, parseConsent } from "@/lib/cookie-consent";
import { CookieConsent } from "@/components/privacy/cookie-consent";
import "./globals.css";
import "@/components/visual/motion-start.css";

const sans = localFont({
  src: "./fonts/source-sans-3.ttf",
  variable: "--font-source",
  weight: "200 900",
  style: "normal",
  display: "swap",
});

const mono = localFont({
  src: "./fonts/fragment-mono.ttf",
  variable: "--font-fragment",
  weight: "400",
  style: "normal",
  display: "swap",
});

const metadata: Metadata = {
  title: {
    default: `${HOSPITAL.shortName} · ${HOSPITAL.name}`,
    template: `%s · ${HOSPITAL.shortName}`,
  },
  description:
    "Ναυτικό Νοσοκομείο Κρήτης στη Σούδα Χανίων. Κλινικές, ραντεβού εξωτερικών ιατρείων, οδηγίες ασθενών και portal δικαιούχων.",
};

export async function generateMetadata() {
  return localizeMetadata(metadata);
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale();
  const cms = await getCurrentCmsContent();
  const cmsPath = (await headers()).get("x-nnk-pathname") || "/";
  const consent = parseConsent((await cookies()).get(CONSENT_COOKIE)?.value);
  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${sans.variable} ${mono.variable} h-full min-h-dvh antialiased`}
    >
      <head>
        <script id="nnk-motion-start" dangerouslySetInnerHTML={{ __html: 'document.documentElement.dataset.motion = "enabled";' }} />
      </head>
      <body className="flex min-h-dvh flex-col bg-[var(--blue)] font-sans text-[var(--white)]">
        <CmsProvider initial={cms} initialPath={cmsPath} enabled={usingStrapi()}><LocaleProvider locale={locale}>
          <div className="app-shell">
            <SmoothScroll />
            <QueryProvider>{children}</QueryProvider>
          </div>
          <CookieConsent initialConsent={consent} />
        </LocaleProvider></CmsProvider>
      </body>
    </html>
  );
}
