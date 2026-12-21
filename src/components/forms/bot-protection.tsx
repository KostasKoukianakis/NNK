"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/components/i18n/locale-provider";
import type {} from "altcha/types/react";

export function BotProtection({ purpose, resetKey = 0, onVerified }: { purpose: "login" | "access" | "contact" | "feedback"; resetKey?: number; onVerified?: (value: string) => void }) {
  const ref = useRef<HTMLElement>(null);
  const [failed, setFailed] = useState(false);
  const locale = useLocale();
  useEffect(() => {
    let active = true;
    const element = ref.current;
    const listener = (event: Event) => {
      const detail = (event as CustomEvent<{ state: string; payload?: string }>).detail;
      onVerified?.(detail.state === "verified" ? detail.payload ?? "" : "");
    };
    element?.addEventListener("statechange", listener);
    void import("altcha").then(() => import("altcha/i18n/el")).then(() => {
      if (active) (element as HTMLElement & { reset?: () => void })?.reset?.();
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; element?.removeEventListener("statechange", listener); };
  }, [resetKey, onVerified]);
  return <div className="bot-protection">
    <altcha-widget ref={ref} challenge={`/api/challenge?purpose=${purpose}`} language={locale === "el" ? "el" : "en"} name="altcha" configuration='{"humanInteractionSignature":false,"workers":2}' />
    {failed && <p role="alert">Ο έλεγχος ασφαλείας δεν φορτώθηκε. Ανανεώστε τη σελίδα.</p>}
  </div>;
}
