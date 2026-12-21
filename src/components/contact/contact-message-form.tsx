"use client";

import { FormEvent, useId, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { Text as T, useTranslator } from "@/components/i18n/locale-provider";
import { Localized, LocalizedLink as Link } from "@/components/i18n/localized";
import { cn } from "@/lib/utils";
import { CONTACT_PURPOSES as PURPOSES } from "@/lib/content/contact-purposes";
import { BotProtection } from "@/components/forms/bot-protection";

const DELIVERY_ERRORS: Record<string, string> = {
  invalid_fields: "Ελέγξτε τα στοιχεία της φόρμας και δοκιμάστε ξανά.",
  storage_unavailable: "Η καταχώριση δεν είναι προσωρινά διαθέσιμη. Δοκιμάστε ξανά ή καλέστε τη γραμματεία στο 28210 82543.",
  rate_limited: "Έγιναν πολλές προσπάθειες. Δοκιμάστε ξανά σε 10 λεπτά.",
  delivery_failed: "Η καταχώριση δεν επιβεβαιώθηκε. Δοκιμάστε ξανά ή καλέστε τη γραμματεία στο 28210 82543.",
  invalid_captcha: "Ολοκληρώστε ξανά τον έλεγχο ασφαλείας.",
  protection_unavailable: "Ο έλεγχος ασφαλείας δεν είναι διαθέσιμος. Δοκιμάστε ξανά ή καλέστε τη γραμματεία.",
};

function FloatingField({
  id,
  name,
  label,
  type = "text",
  required,
  autoComplete,
  placeholder,
  full,
  area,
}: {
  id: string;
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
  placeholder?: string;
  full?: boolean;
  area?: boolean;
}) {
  return (
    <div
      className={cn(
        "contact-field-wrap",
        full && "contact-field-wrap--full",
        area && "contact-field-wrap--area",
        placeholder && "contact-field-wrap--fixed-label",
      )}
    >
      <label htmlFor={id} className={cn("contact-floating-label", area && "contact-floating-label--area")}>
        <T>{label}</T>
      </label>
      {area ? (
        <Localized as="textarea"
          id={id}
          name={name}
          required={required}
          placeholder=" "
          maxLength={900}
          className="contact-input contact-input--area contact-floating-input"
          rows={6}
        />
      ) : (
        <Localized as="input"
          id={id}
          name={name}
          type={type}
          required={required}
          autoComplete={autoComplete}
          maxLength={type === "email" ? 254 : type === "tel" ? 40 : name === "organization" ? 160 : 100}
          placeholder={placeholder ?? " "}
          className="contact-input contact-floating-input"
        />
      )}
    </div>
  );
}

export function ContactMessageForm({ purposeLayout = "chips" }: { purposeLayout?: "chips" | "dropdown" }) {
  const dropdown = purposeLayout === "dropdown";
  const uid = useId();
  const t = useTranslator();
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [deliveryError, setDeliveryError] = useState("");
  const sendingRef = useRef(false);
  const submissionRef = useRef<string | null>(null);
  const [purposeError, setPurposeError] = useState(false);
  const [purposes, setPurposes] = useState<string[]>([]);
  const [captcha, setCaptcha] = useState("");
  const [captchaAttempt, setCaptchaAttempt] = useState(0);

  function togglePurpose(id: string) {
    setPurposeError(false);
    setStatus("idle");
    submissionRef.current = null;
    setPurposes((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id],
    );
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sendingRef.current) return;
    const form = e.currentTarget;
    if (!dropdown && purposes.length === 0) {
      setPurposeError(true);
      form.querySelector<HTMLButtonElement>(".contact-chip")?.focus();
      return;
    }
    if (!form.reportValidity()) return;
    if (!captcha) { setDeliveryError(DELIVERY_ERRORS.invalid_captcha); setStatus("error"); return; }
    const data = new FormData(form);
    submissionRef.current ??= crypto.randomUUID();
    sendingRef.current = true;
    setStatus("sending");
    setDeliveryError("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(data), altcha: captcha, purposes, submissionId: submissionRef.current }),
        signal: AbortSignal.timeout(15_000),
      });
      const result = await response.json();
      if (!response.ok || result.ok !== true) {
        setDeliveryError(DELIVERY_ERRORS[result.error] ?? DELIVERY_ERRORS.delivery_failed);
        setStatus("error");
        return;
      }
      form.reset();
      setPurposes([]);
      submissionRef.current = null;
      setStatus("sent");
    } catch {
      setDeliveryError(DELIVERY_ERRORS.delivery_failed);
      setStatus("error");
    } finally {
      sendingRef.current = false;
      setCaptchaAttempt(v => v + 1);
      setCaptcha("");
    }
  }

  const fid = (name: string) => `${uid}-${name}`;

  return (
    <form className={cn("contact-form", dropdown && "contact-form--dropdown")} onSubmit={onSubmit} onChange={() => { setStatus("idle"); submissionRef.current = null; }} aria-busy={status === "sending"} noValidate>
      <fieldset disabled={status === "sending"} style={{ display: "contents" }}>
        <div hidden aria-hidden="true"><label htmlFor={fid("website")}>Website</label><input id={fid("website")} name="website" tabIndex={-1} autoComplete="off" /></div>
        {!dropdown && <div className="contact-purpose">
          <div className="contact-title-chips contact-title-chips--purpose">
            <span className="contact-cube" aria-hidden="true" />
            <div className="contact-title-form"><T>{"Σκοπός επικοινωνίας"}</T></div>
            <p
              className={cn(
                "contact-purpose-hint",
                purposeError && "contact-purpose-hint--error",
                purposes.length > 0 && "contact-purpose-hint--ok",
              )}
              aria-hidden={purposes.length > 0}
              id={fid("purpose-hint")}
              role={purposeError ? "alert" : undefined}
            ><T>{"Επιλέξτε τουλάχιστον έναν σκοπό."}</T></p>
          </div>
          <Localized as="div" className="contact-checkbox-group" role="group" aria-label="Σκοπός" aria-describedby={fid("purpose-hint")}>
            {PURPOSES.map((p) => {
              const checked = purposes.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={checked}
                  onClick={() => togglePurpose(p.id)}
                  className={cn("contact-chip", checked && "contact-chip--checked")}
                >
                  <span className="contact-chip-bg" aria-hidden="true" />
                  <span className="contact-chip-txt"><T>{p.label}</T></span>
                </button>
              );
            })}
          </Localized>
          {purposes.map(purpose => <input key={purpose} type="hidden" name="purpose" value={purpose} />)}
        </div>}

        <div className="contact-details">
          <div className="contact-title-chips">
            <span className="contact-cube" aria-hidden="true" />
            <div className="contact-title-form"><T>{"Στοιχεία επικοινωνίας"}</T></div>
          </div>

          <div className="contact-form-grid">
            <FloatingField
              id={fid("firstName")}
              name="firstName"
              label="Όνομα*"
              autoComplete="given-name"
              required
            />
            <FloatingField
              id={fid("lastName")}
              name="lastName"
              label="Επίθετο*"
              autoComplete="family-name"
              required
            />
            <FloatingField
              id={fid("email")}
              name="email"
              label="Email*"
              type="email"
              autoComplete="email"
              required
            />
            <FloatingField
              id={fid("phone")}
              name="phone"
              label="Τηλέφωνο*"
              type="tel"
              autoComplete="tel"
              required
            />
            {dropdown && <div className="contact-field-wrap contact-field-wrap--fixed-label">
              <label htmlFor={fid("purpose")} className="contact-floating-label"><T>Σκοπός επικοινωνίας</T>*</label>
              <select
                id={fid("purpose")}
                name="purpose"
                className="contact-input contact-purpose-select"
                value={purposes[0] ?? ""}
                onChange={event => setPurposes(event.target.value ? [event.target.value] : [])}
                required
              >
                <option value="" disabled>{t("Επιλέξτε σκοπό")}</option>
                {PURPOSES.map(p => <option key={p.id} value={p.id}>{t(p.label)}</option>)}
              </select>
              <ChevronDown className="contact-select-arrow" aria-hidden="true" />
            </div>}
            <FloatingField
              id={fid("org")}
              name="organization"
              label="Οργανισμός*"
              autoComplete="organization"
              placeholder={dropdown ? "π.χ. Πολεμικό Ναυτικό" : undefined}
              required
              full={!dropdown}
            />
            <FloatingField
              id={fid("message")}
              name="message"
              label="Μήνυμα*"
              required
              full
              area
            />
          </div>

          <BotProtection purpose="contact" onVerified={setCaptcha} resetKey={captchaAttempt} />
          <div className="contact-submit">
            <button type="submit" className="contact-submit-btn" disabled={status === "sending"}>
              <span><T>{status === "sending" ? "Αποστολή…" : "Αποστολή μηνύματος"}</T></span>
              <span className="contact-submit-arrow" aria-hidden="true">
                <ArrowUpRight className="size-[1em]" strokeWidth={2.25} />
              </span>
            </button>
            {status === "sent" && <p className="contact-feedback" role="status"><T>Το μήνυμά σας καταχωρίστηκε και είναι διαθέσιμο στη γραμματεία του ΝΝΚ.</T></p>}
            {status === "error" && <p className="contact-feedback contact-feedback--error" role="alert"><T>{deliveryError}</T></p>}
            <p className="contact-privacy"><T>{"Με την αποστολή συμφωνείτε με την"}</T><T>{" "}</T>
              <Link href="/privacy"><T>{"Πολιτική Απορρήτου"}</T></Link><T>{". Όχι δεδομένα υγείας."}</T></p>
          </div>
        </div>
      </fieldset>
    </form>
  );
}
