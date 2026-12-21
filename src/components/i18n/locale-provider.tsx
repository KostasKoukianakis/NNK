"use client";

import { Children, createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { DEFAULT_LOCALE, translate, localizeTitle, type Locale } from "@/lib/i18n/translate";
import { getLenisInstance } from "@/lib/scrollControl";
import { useCms } from "@/components/cms/provider";
import { normalizeMessage } from "@/lib/i18n/translate";

const LocaleContext = createContext<{ locale: Locale; changeLocale: (locale: Locale) => Promise<void> }>({
  locale: DEFAULT_LOCALE,
  changeLocale: async () => {},
});

export function LocaleProvider({ locale: initialLocale, children }: { locale: Locale; children: ReactNode }) {
  const [locale, setLocale] = useState(initialLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
    const updateTitle = () => {
      const title = localizeTitle(document.title, locale);
      if (title !== document.title) document.title = title;
    };
    updateTitle();
    const observer = new MutationObserver(updateTitle);
    observer.observe(document.head, { subtree: true, childList: true, characterData: true });
    return () => observer.disconnect();
  }, [locale]);

  async function changeLocale(next: Locale) {
    if (next === locale) return;
    const response = await fetch("/api/preferences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ locale: next }),
    });
    if (!response.ok) throw new Error("Could not save language");

    const update = () => {
      const { scrollX, scrollY } = window;
      window.dispatchEvent(new Event("nnk:before-locale-change"));
      flushSync(() => setLocale(next));
      const restoreScroll = () => {
        const lenis = getLenisInstance();
        lenis?.resize();
        if (lenis) lenis.scrollTo(scrollY, { immediate: true, force: true });
        else window.scrollTo({ left: scrollX, top: scrollY, behavior: "instant" });
      };
      // Translated paragraphs can change height; keep browser anchoring from moving the page.
      restoreScroll();
      requestAnimationFrame(restoreScroll);
    };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced && document.startViewTransition) {
      document.documentElement.classList.add("locale-transition");
      try {
        await document.startViewTransition(update).finished;
      } finally {
        document.documentElement.classList.remove("locale-transition");
      }
    } else {
      update();
    }
  }

  return <LocaleContext.Provider value={{ locale, changeLocale }}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  return useContext(LocaleContext).locale;
}

export function useLanguageChange() {
  return useContext(LocaleContext).changeLocale;
}

export function useTranslator() {
  const locale = useLocale();
  const { texts } = useCms();
  return (source: string) => {
    const replacement = texts[normalizeMessage(source)]?.[locale];
    return replacement === undefined ? translate(source, locale) : `${source.match(/^\s*/)?.[0] ?? ""}${replacement}${source.match(/\s*$/)?.[0] ?? ""}`;
  };
}

export function translateChildren(children: ReactNode, locale: Locale): ReactNode {
  return Children.map(children, (child) => typeof child === "string" ? translate(child, locale) : child);
}

/** A fragment keeps the existing DOM and typography intact in both languages. */
export function Text({ children }: { children?: ReactNode }) {
  const t = useTranslator();
  return Children.map(children, child => typeof child === "string" ? t(child) : child);
}
