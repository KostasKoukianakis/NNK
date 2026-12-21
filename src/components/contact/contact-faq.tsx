"use client";
import { Text as T } from "@/components/i18n/locale-provider";


import { useId, useState } from "react";
import { LocalizedLink as Link } from "@/components/i18n/localized";
import { ChevronDown } from "lucide-react";
import { CONTACT_FAQS } from "@/lib/content/faq";
import { cn } from "@/lib/utils";

export function ContactFaq({ initialOpenId = CONTACT_FAQS[0]?.id ?? null, openId: controlledOpenId, onOpenChange }: {
  initialOpenId?: string | null;
  openId?: string | null;
  onOpenChange?: (id: string | null) => void;
}) {
  const baseId = useId();
  const [internalOpenId, setOpenId] = useState<string | null>(initialOpenId);
  const openId = controlledOpenId === undefined ? internalOpenId : controlledOpenId;

  function toggle(id: string) {
    const next = openId === id ? null : id;
    setOpenId(next);
    onOpenChange?.(next);
  }

  return (
    <section className="contact-faq" aria-labelledby={`${baseId}-heading`}>
      <div className="contact-faq-inner">
        <div className="contact-faq-heading">
          <div className="contact-title-chips">
            <span className="contact-cube" aria-hidden="true" />
            <p className="contact-faq-eyebrow"><T>{"Οδηγός ασθενών"}</T></p>
          </div>
          <h2 id={`${baseId}-heading`} className="contact-faq-h2"><T>{"Συχνές ερωτήσεις"}</T></h2>
          <p className="contact-faq-lead"><T>{"Απαντήσεις για ραντεβού, επίσκεψη και γραμματεία. Για ό,τι δεν καλύπτεται εδώ, χρησιμοποιήστε τη φόρμα επικοινωνίας ή καλέστε τη γραμματεία."}</T></p>
        </div>

        <div className="contact-faq-list">
          {CONTACT_FAQS.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `${baseId}-panel-${item.id}`;
            const buttonId = `${baseId}-btn-${item.id}`;

            return (
              <div
                key={item.id}
                className={cn("contact-faq-item", isOpen && "is-open")}
              >
                <button
                  type="button"
                  id={buttonId}
                  className="contact-faq-trigger"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggle(item.id)}
                >
                  <span className="contact-faq-q"><T>{item.question}</T></span>
                  <span className="contact-faq-icon" aria-hidden="true">
                    <ChevronDown className="size-[1.1em]" strokeWidth={2.25} />
                  </span>
                </button>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className="contact-faq-panel"
                  hidden={!isOpen}
                >
                  <div className="contact-faq-answer">
                    {item.answer.map((p) => (
                      <p key={p}><T>{p}</T></p>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <p className="contact-faq-more"><T>{"Δείτε επίσης τις"}</T><T>{" "}</T>
          <Link href="/guidelines"><T>{"οδηγίες ασθενών"}</T></Link>
          <T>{" "}</T><T>{"και τους"}</T><T>{" "}</T>
          <Link href="/eligibility"><T>{"δικαιούχους"}</T></Link>.
        </p>
      </div>
    </section>
  );
}
