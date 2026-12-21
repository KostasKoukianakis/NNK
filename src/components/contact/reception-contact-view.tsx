"use client";
import { LocalizedLink as CmsLink } from "@/components/i18n/localized";


import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { Text as T } from "@/components/i18n/locale-provider";
import { HOSPITAL } from "@/lib/constants";
import { formatPhoneHref } from "@/lib/utils";
import { ComputerTerminal } from "./contact-room";
import { useReceptionLook } from "./use-reception-look";
import { ContactMessageForm } from "./contact-message-form";
import { ContactFaq } from "./contact-faq";
import { ReceptionArchitecture, ReceptionCounter, ReceptionGlass } from "./reception-architecture";
import room from "./contact-room.module.css";
import styles from "./reception-contact.module.css";

export function ReceptionContactView() {
  const receptionRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLElement>(null);
  const [faqOpenId, setFaqOpenId] = useState<string | null>(null);
  const resetFaq = useCallback(() => setFaqOpenId(null), []);
  const { prepareView, restoreView } = useReceptionLook(receptionRef, sceneRef);
  useLayoutEffect(() => {
    const header = document.querySelector<HTMLElement>("header.site-chrome");
    if (!header) return;
    const resize = () => receptionRef.current?.style.setProperty("--contact-header-height", `${header.offsetHeight}px`);
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);


  return (
    <div ref={receptionRef} className={`${room.room} ${styles.reception}`} data-contact-room>
      <section ref={sceneRef} className={styles.scene} aria-labelledby="reception-heading">
        <div className={styles.viewpoint}>
        <div className={styles.camera} data-contact-camera>
          <div className={styles.wallLayer}>
            <ReceptionArchitecture />
            <div className={styles.heading} data-contact-background>
              <span><T>Γραμματεία</T><span aria-hidden="true"> / </span><T>Ναυτικό Νοσοκομείο Κρήτης</T></span>
              <h1 id="reception-heading"><T>Ας συνδεθούμε</T></h1>
            </div>
          </div>
          <ReceptionGlass />
          <ReceptionCounter />
          <div className={styles.terminals}>
            <ComputerTerminal prepareView={prepareView} restoreView={restoreView} furniture={false} projection="left" className={styles.formStation} closeLabel="Επιστροφή στη ρεσεψιόν">
              <ContactMessageForm />
            </ComputerTerminal>
            <ComputerTerminal prepareView={prepareView} restoreView={restoreView} onClose={resetFaq} furniture={false} projection="right" className={styles.faqStation} kind="faq" title="Συχνές ερωτήσεις" eyebrow="Οδηγός ασθενών" openLabel="Ανοίξτε τις ερωτήσεις" closeLabel="Επιστροφή στη ρεσεψιόν" housingLabel={
              <div className={styles.monitorSticker} aria-label="Γραμματεία">
                <p><T>Γραμματεία</T></p>
                <CmsLink href={`mailto:${HOSPITAL.email}`}><T>{HOSPITAL.email}</T></CmsLink>
                <CmsLink href={formatPhoneHref(HOSPITAL.phones.secretariat)}><T>{HOSPITAL.phones.secretariat}</T></CmsLink>
              </div>
            }>
              <div className={`${room.faqWall} ${room.faqReader} ${styles.faqContent}`}>
                <ContactFaq openId={faqOpenId} onOpenChange={setFaqOpenId} initialOpenId={null} />
              </div>
            </ComputerTerminal>
          </div>
        </div>
        </div>
      </section>
    </div>
  );
}
