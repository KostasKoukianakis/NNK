"use client";

import Link from "next/link";
import { FormEvent, useEffect, useId, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { useReducedMotion } from "framer-motion";
import { HOSPITAL } from "@/lib/constants";
import { CIRCUIT_ECG_MAIN, CIRCUIT_ECG_SUB } from "@/lib/circuit-ecg-path";
import { cn, formatPhoneHref } from "@/lib/utils";

const PURPOSES = [
  { id: "appointments", label: "Ραντεβού" },
  { id: "hyperbaric", label: "Υπερβαρική" },
  { id: "info", label: "Γενικές πληροφορίες" },
  { id: "partnership", label: "Συνεργασία" },
  { id: "thanks", label: "Ευχαριστίες" },
  { id: "other", label: "Άλλο" },
] as const;

const CONTACT_ECG_PATHS = [CIRCUIT_ECG_MAIN, CIRCUIT_ECG_SUB] as const;

function pathLen(el: SVGPathElement) {
  try {
    return el.getTotalLength();
  } catch {
    return 0;
  }
}

function FloatingField({
  id,
  name,
  label,
  type = "text",
  required,
  autoComplete,
  full,
  area,
}: {
  id: string;
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
  full?: boolean;
  area?: boolean;
}) {
  return (
    <div
      className={cn(
        "contact-field-wrap",
        full && "contact-field-wrap--full",
        area && "contact-field-wrap--area",
      )}
    >
      <label htmlFor={id} className={cn("contact-floating-label", area && "contact-floating-label--area")}>
        {label}
      </label>
      {area ? (
        <textarea
          id={id}
          name={name}
          required={required}
          placeholder=" "
          maxLength={900}
          className="contact-input contact-input--area contact-floating-input"
          rows={6}
        />
      ) : (
        <input
          id={id}
          name={name}
          type={type}
          required={required}
          autoComplete={autoComplete}
          placeholder=" "
          className="contact-input contact-floating-input"
        />
      )}
    </div>
  );
}

function ContactLines() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const root = wrapRef.current;
    if (!root || reduceMotion) return;

    const basePaths = Array.from(root.querySelectorAll<SVGPathElement>(".contact-ecg-base"));
    const pulsePaths = Array.from(root.querySelectorAll<SVGPathElement>(".contact-ecg-pulse"));

    const ctx = gsap.context(() => {
      basePaths.forEach((p, i) => {
        const len = pathLen(p);
        if (!len) return;
        p.style.strokeDasharray = String(len);
        p.style.strokeDashoffset = String(len);
        gsap.to(p, {
          strokeDashoffset: 0,
          duration: 2.4 + i * 0.2,
          ease: "power2.inOut",
          delay: 0.15,
          onComplete: () => {
            p.style.strokeDasharray = "";
            p.style.strokeDashoffset = "";
          },
        });
      });

      pulsePaths.forEach((p, i) => {
        const len = pathLen(p);
        if (!len) return;
        const seg = Math.max(56, len * 0.05);
        p.style.strokeDasharray = `${seg} ${len}`;
        p.style.strokeDashoffset = "0";
        gsap.set(p, { opacity: 0 });
        gsap.to(p, {
          opacity: 1,
          duration: 0.4,
          delay: 1.1 + i * 0.12,
        });
        gsap.to(p, {
          strokeDashoffset: -(len + seg),
          duration: 3.6 + i * 0.25,
          ease: "none",
          repeat: -1,
          delay: 1.1 + i * 0.12,
        });
      });
    }, root);

    return () => ctx.revert();
  }, [reduceMotion]);

  return (
    <div ref={wrapRef} className="contact-lines-wrap" aria-hidden="true">
      <svg
        className="contact-lines-svg"
        viewBox="-80 440 860 520"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMinYMid meet"
      >
        <defs>
          <linearGradient
            id="contact-ecg-grad-main"
            x1="-80"
            y1="700"
            x2="780"
            y2="520"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="white" stopOpacity="0" />
            <stop offset="0.14" stopColor="white" stopOpacity="0.55" />
            <stop offset="0.5" stopColor="white" stopOpacity="0.85" />
            <stop offset="0.82" stopColor="white" stopOpacity="0.4" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <linearGradient
            id="contact-ecg-grad-sub"
            x1="-60"
            y1="720"
            x2="800"
            y2="500"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="white" stopOpacity="0" />
            <stop offset="0.14" stopColor="white" stopOpacity="0.4" />
            <stop offset="0.5" stopColor="white" stopOpacity="0.6" />
            <stop offset="0.82" stopColor="white" stopOpacity="0.3" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </linearGradient>
        </defs>

        {CONTACT_ECG_PATHS.map((d, i) => (
          <path
            key={`base-${i}`}
            className="contact-ecg-base"
            d={d}
            stroke={i === 0 ? "url(#contact-ecg-grad-main)" : "url(#contact-ecg-grad-sub)"}
            strokeOpacity={i === 0 ? 0.75 : 0.48}
            strokeWidth={i === 0 ? 1.7 : 1.35}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            vectorEffect="non-scaling-stroke"
          />
        ))}

        {CONTACT_ECG_PATHS.map((d, i) => (
          <path
            key={`pulse-${i}`}
            className="contact-ecg-pulse"
            d={d}
            stroke="white"
            strokeOpacity={i === 0 ? 0.95 : 0.55}
            strokeWidth={i === 0 ? 2 : 1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            vectorEffect="non-scaling-stroke"
            opacity={0}
          />
        ))}
      </svg>
    </div>
  );
}

export function ContactView() {
  const uid = useId();
  const [status, setStatus] = useState<"idle" | "done">("idle");
  const [purposes, setPurposes] = useState<string[]>([]);

  function togglePurpose(id: string) {
    setPurposes((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id],
    );
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (purposes.length === 0) return;
    setStatus("done");
  }

  const fid = (name: string) => `${uid}-${name}`;

  return (
    <div className="contact-page">
      <div className="contact-hero-wrap">
        <div className="contact-heading">
          <h1 className="contact-h1">Ας συνδεθούμε</h1>
        </div>

        <div className="contact-row">
          <div className="contact-flex">
            <aside className="contact-info">
              <div className="contact-sticky">
                <div className="contact-title-left">
                  <div className="contact-title-get">Επικοινωνήστε</div>
                  <div className="contact-p-get">
                    <p className="contact-p-gen">
                      Πείτε μας τι χρειάζεστε — ραντεβού, πληροφορίες ή συνεργασία — και θα σας
                      κατευθύνουμε σωστά. Όχι δεδομένα υγείας μέσω φόρμας.
                    </p>
                  </div>
                </div>

                <div className="contact-contacts">
                  <div className="contact-partnership">
                    <div className="contact-title-contact">Γραμματεία</div>
                    <a href={`mailto:${HOSPITAL.email}`} className="contact-link">
                      {HOSPITAL.email}
                    </a>
                    <a
                      href={formatPhoneHref(HOSPITAL.phones.secretariat)}
                      className="contact-link"
                    >
                      {HOSPITAL.phones.secretariat}
                    </a>
                  </div>
                </div>
              </div>
            </aside>

            <div className="contact-form-col">
              {status === "done" ? (
                <p className="contact-done" role="status">
                  Ευχαριστούμε. Θα επικοινωνήσουμε για γενικές πληροφορίες — όχι για δεδομένα
                  υγείας.
                </p>
              ) : (
                <form className="contact-form" onSubmit={onSubmit} noValidate>
                  <div className="contact-purpose">
                    <div className="contact-title-chips contact-title-chips--purpose">
                      <span className="contact-cube" aria-hidden="true" />
                      <div className="contact-title-form">Σκοπός επικοινωνίας</div>
                      <p
                        className={cn(
                          "contact-purpose-hint",
                          purposes.length > 0 && "contact-purpose-hint--ok",
                        )}
                        aria-hidden={purposes.length > 0}
                      >
                        Επιλέξτε τουλάχιστον έναν σκοπό.
                      </p>
                    </div>
                    <div className="contact-checkbox-group" role="group" aria-label="Σκοπός">
                      {PURPOSES.map((p) => {
                        const checked = purposes.includes(p.id);
                        return (
                          <label
                            key={p.id}
                            className={cn("contact-chip", checked && "contact-chip--checked")}
                          >
                            <input
                              type="checkbox"
                              name="purpose"
                              value={p.id}
                              checked={checked}
                              onChange={() => togglePurpose(p.id)}
                              className="sr-only"
                            />
                            <span className="contact-chip-bg" aria-hidden="true" />
                            <span className="contact-chip-txt">{p.label}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="contact-details">
                    <div className="contact-title-chips">
                      <span className="contact-cube" aria-hidden="true" />
                      <div className="contact-title-form">Στοιχεία επικοινωνίας</div>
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
                      <FloatingField
                        id={fid("org")}
                        name="organization"
                        label="Οργανισμός*"
                        autoComplete="organization"
                        required
                        full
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

                    <div className="contact-submit">
                      <button type="submit" className="contact-submit-btn">
                        <span>Αποστολή μηνύματος</span>
                        <span className="contact-submit-arrow" aria-hidden="true">
                          <ArrowUpRight className="size-[1em]" strokeWidth={2.25} />
                        </span>
                      </button>
                      <p className="contact-privacy">
                        Με την αποστολή συμφωνείτε με την{" "}
                        <Link href="/privacy">Πολιτική Απορρήτου</Link>. Όχι δεδομένα υγείας.
                      </p>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        <ContactLines />
      </div>
    </div>
  );
}
