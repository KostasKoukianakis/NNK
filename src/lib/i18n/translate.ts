import english from "./en.json";

export type Locale = "el" | "en";
export const LOCALE_COOKIE = "nnk-locale";
export const DEFAULT_LOCALE: Locale = "el";

export function resolveLocale(value?: string): Locale {
  return value === "en" ? "en" : DEFAULT_LOCALE;
}

export function normalizeMessage(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

const messages: Record<string, string> = english;
const greek = Object.fromEntries(Object.entries(messages).map(([el, en]) => [en, el]));

export function localizeTitle(title: string, locale: Locale): string {
  return title.split(" · ").map((part) => locale === "el" ? greek[part] ?? part : translate(part, locale)).join(" · ");
}
const templates = Object.entries(messages)
  .filter(([key]) => /\{\d+\}/.test(key))
  .map(([key, value]) => ({
    pattern: new RegExp(`^${key.split(/\{\d+\}/).map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("(.+?)")}$`),
    value,
  }));

export function translate(source: string, locale: Locale): string {
  if (locale === "el") return source;
  const key = normalizeMessage(source);
  let result = messages[key];
  if (result === undefined) {
    for (const { pattern, value } of templates) {
      const match = pattern.exec(key);
      if (!match) continue;
      result = value.replace(/\{(\d+)\}/g, (_, index: string) => translate(match[Number(index) + 1], locale));
      break;
    }
  }
  if (result === undefined) return source;
  return `${source.match(/^\s*/)?.[0] ?? ""}${result}${source.match(/\s*$/)?.[0] ?? ""}`;
}
