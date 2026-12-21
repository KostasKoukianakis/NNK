"use client";
import { LocalizedLink as CmsLink } from "@/components/i18n/localized";

import { Text as T } from "@/components/i18n/locale-provider";
import { ContactMessageForm } from "./contact-message-form";


import { LocalizedLink as Link } from "@/components/i18n/localized";
import { useLayoutEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { HOSPITAL } from "@/lib/constants";
import { ContactRoomArchitecture, ContactRoomLocker, ComputerTerminal, EcgStation } from "./contact-room";
import { ContactFaqBoard } from "./contact-faq-board";
import styles from "./contact-room.module.css";
import { formatPhoneHref } from "@/lib/utils";

export function ClinicalContactView() {
  const roomRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const header = document.querySelector<HTMLElement>("header.site-chrome");
    if (!header) return;
    const resize = () => roomRef.current?.style.setProperty("--contact-header-height", `${header.offsetHeight}px`);
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={roomRef} className={styles.room} data-contact-room>
      <section className={styles.scene}>
        <div className={styles.cameraRig} data-contact-camera>
        <ContactRoomArchitecture />
        <div className={styles.heading} data-contact-background>
          <h1><T>{"Ας συνδεθούμε"}</T></h1>
        </div>
        <ContactRoomLocker />
        <div className={styles.equipment}>
          <aside className={styles.left} data-contact-background>
            <EcgStation />
          </aside>
          <ComputerTerminal>
            <ContactMessageForm />
          </ComputerTerminal>
        </div>
        <ContactFaqBoard />
      <section className={styles.contactDetails} data-contact-background>
        <div className={styles.intro}>
          <h2><T>Επικοινωνήστε</T></h2>
          <p><T>{"Πείτε μας τι χρειάζεστε — ραντεβού, πληροφορίες ή συνεργασία — και θα σας κατευθύνουμε σωστά. Όχι δεδομένα υγείας μέσω φόρμας."}</T></p>
        </div>
        <div className={styles.contactPlaque}>
          <h3><T>Γραμματεία</T></h3>
          <CmsLink href={`mailto:${HOSPITAL.email}`}><span><T>{HOSPITAL.email}</T></span><ArrowUpRight aria-hidden="true" /></CmsLink>
          <CmsLink href={formatPhoneHref(HOSPITAL.phones.secretariat)}><span><T>{HOSPITAL.phones.secretariat}</T></span><ArrowUpRight aria-hidden="true" /></CmsLink>
        </div>
      </section>
      <div className={styles.roomLinks} data-contact-background>
        <Link href="/privacy"><T>Πολιτική απορρήτου</T></Link>
        <button type="button" onClick={() => window.dispatchEvent(new Event("nnk:cookie-settings"))}><T>Ρυθμίσεις cookies</T></button>
      </div>
        </div>
      </section>
    </div>
  );
}
