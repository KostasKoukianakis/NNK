"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { CONTACT_FAQS } from "@/lib/content/faq";
import { cn } from "@/lib/utils";

export function ContactFaq() {
  const baseId = useId();
  const [openId, setOpenId] = useState<string | null>(CONTACT_FAQS[0]?.id ?? null);

  function toggle(id: string) {
    setOpenId((prev) => (prev === id ? null : id));
  }

  return (
    <section className="contact-faq" aria-labelledby={`${baseId}-heading`}>
      <div className="contact-faq-inner">
        <div className="contact-faq-heading">
          <div className="contact-title-chips">
            <span className="contact-cube" aria-hidden="true" />
            <p className="contact-faq-eyebrow">Οδηγός ασθενών</p>
          </div>
          <h2 id={`${baseId}-heading`} className="contact-faq-h2">
            Συχνές ερωτήσεις
          </h2>
          <p className="contact-faq-lead">
            Απαντήσεις για ραντεβού, επίσκεψη και γραμματεία. Για ό,τι δεν καλύπτεται εδώ,
            χρησιμοποιήστε τη φόρμα επάνω ή καλέστε τη γραμματεία.
          </p>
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
                  <span className="contact-faq-q">{item.question}</span>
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
                      <p key={p}>{p}</p>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <p className="contact-faq-more">
          Δείτε επίσης τις{" "}
          <Link href="/guidelines">οδηγίες ασθενών</Link>
          {" "}και τους{" "}
          <Link href="/eligibility">δικαιούχους</Link>.
        </p>
      </div>
    </section>
  );
}
