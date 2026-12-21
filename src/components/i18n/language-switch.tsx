"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, Globe2 } from "lucide-react";
import { type Locale } from "@/lib/i18n/translate";
import { useLocale, useLanguageChange } from "./locale-provider";
import styles from "./language-switch.module.css";

export function LanguageSwitch() {
  const locale = useLocale();
  const changeLocale = useLanguageChange();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape, true);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape, true);
    };
  }, [open]);

  async function select(next: Locale) {
    if (pending) return;
    if (next === locale) { setOpen(false); triggerRef.current?.focus(); return; }
    setPending(true);
    setFailed(false);
    try {
      await changeLocale(next);
      setOpen(false);
      triggerRef.current?.focus();
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <div ref={rootRef} className={styles.picker} aria-busy={pending}>
      <button ref={triggerRef} className={styles.trigger} type="button" aria-label={locale === "el" ? "Αλλαγή γλώσσας, Ελληνικά" : "Change language, English"} aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(value => !value)}>
        <Globe2 size={27} aria-hidden="true" /><span>{locale.toUpperCase()}</span>
      </button>
      {open && <div id={panelId} className={styles.options} role="group" aria-label={locale === "el" ? "Γλώσσα" : "Language"}>
      {(["el", "en"] as const).map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-label={code === "el" ? "Ελληνικά" : "English"}
          title={code === "el" ? "Ελληνικά" : "English"}
          aria-pressed={locale === code}
          disabled={pending}
          onClick={() => select(code)}
        >
          <span>{code === "el" ? "Ελληνικά" : "English"}</span>
          {locale === code && <Check size={16} aria-hidden="true" />}
        </button>
      ))}
      </div>}
      {failed ? <span className="sr-only" role="alert">{locale === "el" ? "Η αλλαγή γλώσσας απέτυχε. Δοκιμάστε ξανά." : "Language could not be changed. Please try again."}</span> : null}
    </div>
  );
}
