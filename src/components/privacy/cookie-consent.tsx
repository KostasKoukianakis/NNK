"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, ChevronDown, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { CONSENT_VERSION, type CookieConsent as Consent } from "@/lib/cookie-consent";
import { Text as T, useTranslator } from "@/components/i18n/locale-provider";
import { LocalizedLink as Link } from "@/components/i18n/localized";
import { LocalizedImage as Image } from "@/components/i18n/localized";

export function CookieConsent({ initialConsent }: { initialConsent: Consent | null }) {
  const t = useTranslator();
  const [open, setOpen] = useState(!initialConsent);
  const [consent, setConsent] = useState(initialConsent);
  const [details, setDetails] = useState(false);
  const [preferences, setPreferences] = useState(initialConsent?.preferences ?? false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const reopen = () => {
      setPreferences(consent?.preferences ?? false);
      setDetails(true);
      setOpen(true);
    };
    window.addEventListener("nnk:cookie-settings", reopen);
    return () => window.removeEventListener("nnk:cookie-settings", reopen);
  }, [consent]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && !dialog?.open) dialog?.showModal();
    else if (!open && dialog?.open) dialog.close();
  }, [open]);

  async function save(allowPreferences: boolean) {
    setPending(true);
    setError(false);
    try {
      const response = await fetch("/api/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ consent: { version: CONSENT_VERSION, preferences: allowPreferences } }),
      });
      if (!response.ok) throw new Error();
      setPreferences(allowPreferences);
      setConsent({ version: CONSENT_VERSION, preferences: allowPreferences });
      setOpen(false);
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      {!open && !consent ? <button className="cookie-reopen" type="button" onClick={() => { setDetails(true); setOpen(true); }} aria-label={t("Ρυθμίσεις απορρήτου και cookies")}>
        <ShieldCheck size={16} aria-hidden="true" />
        <span>Cookies</span>
      </button> : null}

      <dialog
        ref={dialogRef}
        className="cookie-panel"
        aria-labelledby="cookie-title"
        aria-describedby="cookie-intro"
        onCancel={(event) => { event.preventDefault(); setOpen(false); }}
        data-lenis-prevent
      >
        <div className="cookie-panel-heading">
          <span className="cookie-emblem"><Image src="/media/hospital/nnk.png" alt="" width={200} height={232} sizes="48px" className="size-full object-contain" /></span>
          <div>
            <p className="cookie-eyebrow"><T>ΝΝΚ · Απόρρητο & cookies</T></p>
            <h2 id="cookie-title"><T>Η ιδιωτικότητά σας, προτεραιότητα.</T></h2>
          </div>
        </div>

        <div className="cookie-panel-body">
          <p id="cookie-intro"><T>Χρησιμοποιούμε απαραίτητα cookies για την ασφαλή λειτουργία του ιστοτόπου. Με τη συγκατάθεσή σας, μπορούμε επίσης να θυμόμαστε την προτίμηση γλώσσας σας στις επόμενες επισκέψεις.</T></p>
          <p className="cookie-muted"><T>Εσείς επιλέγετε. Μπορείτε να αποδεχθείτε, να αρνηθείτε ή να προσαρμόσετε τις προτιμήσεις σας.</T></p>

          {details ? (
            <div className="cookie-details" id="cookie-details">
              <div className="cookie-category">
                <div className="cookie-category-top"><h3><T>Απαραίτητα cookies</T></h3><span className="cookie-active"><Check size={13} aria-hidden="true" /><T>Πάντα ενεργά</T></span></div>
                <p><T>Χρειάζονται για την ασφάλεια, τη σύνδεση στο portal και την αποθήκευση της επιλογής απορρήτου σας. Η τρέχουσα επιλογή γλώσσας διατηρείται κατά την περιήγηση ακόμη και χωρίς προαιρετικά cookies.</T></p>
              </div>
              <div className="cookie-category">
                <label className="cookie-category-top" htmlFor="cookie-preferences"><h3><T>Προτιμήσεις γλώσσας</T></h3><input id="cookie-preferences" type="checkbox" role="switch" checked={preferences} onChange={(event) => setPreferences(event.target.checked)} disabled={pending} /></label>
                <p><T>Αν το επιτρέψετε, θυμόμαστε τη γλώσσα σας για επόμενες επισκέψεις. Διαφορετικά, η προτίμηση διαρκεί μόνο για τη συνεδρία του προγράμματος περιήγησης.</T></p>
              </div>
              <div className="cookie-category">
                <div className="cookie-category-top"><h3><T>Στατιστικά & διαφήμιση</T></h3><span className="cookie-inactive"><T>Δεν χρησιμοποιούνται</T></span></div>
                <p><T>Στην παρούσα έκδοση δεν χρησιμοποιούμε cookies αναλυτικών στοιχείων, εξατομικευμένη διαφήμιση, ακριβή γεωεντοπισμό ή σάρωση συσκευών. Δεν υπάρχει δίκτυο διαφημιστικών συνεργατών.</T></p>
              </div>
              <details className="cookie-technical">
                <summary><T>Cookies & διάρκεια αποθήκευσης</T><ChevronDown size={16} aria-hidden="true" /></summary>
                <dl>
                  <dt>nnk-cookie-consent</dt><dd><T>Η επιλογή απορρήτου σας · 13 μήνες.</T></dd>
                  <dt>nnk-locale</dt><dd><T>Ελληνικά ή αγγλικά · συνεδρία, ή 13 μήνες αν επιτρέψετε την αποθήκευση προτιμήσεων.</T></dd>
                  <dt><T>Cookies σύνδεσης</T></dt><dd><T>Χρησιμοποιούνται όταν συνδέεστε στο portal, για την ασφαλή συνεδρία και την ανανέωση της σύνδεσης.</T></dd>
                </dl>
              </details>
              <p className="cookie-muted"><T>Οι επιλογές ισχύουν μόνο για αυτόν τον ιστότοπο. Μπορείτε να τις αλλάξετε ή να ανακαλέσετε τη συγκατάθεσή σας οποτεδήποτε από το κουμπί «Cookies» στο υποσέλιδο. Οι σύνδεσμοι προς υπηρεσίες τρίτων, όπως οι Χάρτες Google, ανοίγουν ξεχωριστά και διέπονται από τις δικές τους πολιτικές.</T></p>
            </div>
          ) : null}

          <Link href="/privacy" className="cookie-policy" onClick={() => setOpen(false)}><T>Πολιτική απορρήτου</T><ArrowUpRight size={15} aria-hidden="true" /></Link>
          {error ? <p role="alert" className="cookie-error"><T>Δεν αποθηκεύτηκαν οι επιλογές. Δοκιμάστε ξανά.</T></p> : null}
        </div>

        <div className="cookie-panel-actions" aria-busy={pending}>
          {details ? (
            <button className="cookie-save" type="button" disabled={pending} onClick={() => save(preferences)}><SlidersHorizontal size={15} aria-hidden="true" /><T>Αποθήκευση επιλογών</T></button>
          ) : (
            <button className="cookie-save" type="button" aria-expanded={details} aria-controls="cookie-details" onClick={() => setDetails(true)}><SlidersHorizontal size={15} aria-hidden="true" /><T>Περισσότερες επιλογές</T></button>
          )}
          <div className="cookie-decisions">
            <button type="button" disabled={pending} onClick={() => save(false)}><T>Διαφωνώ</T></button>
            <button className="cookie-accept" type="button" disabled={pending} onClick={() => save(true)}><T>Συμφωνώ</T><ArrowUpRight size={17} aria-hidden="true" /></button>
          </div>
        </div>
      </dialog>
    </>
  );
}
