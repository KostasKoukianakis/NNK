"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight, Minimize2 } from "lucide-react";
import { Text as T, useTranslator } from "@/components/i18n/locale-provider";
import { CONTACT_FAQS } from "@/lib/content/faq";
import { getLenisInstance } from "@/lib/scrollControl";
import { ContactFaq } from "./contact-faq";
import { getFaqBoardTransform } from "./contact-room-geometry";
import styles from "./contact-room.module.css";

export function ContactFaqBoard() {
  const t = useTranslator();
  const [selected, setSelected] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closingRef = useRef(false);
  const animationRef = useRef<Animation | null>(null);
  const boardRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const board = boardRef.current;
    const rig = board?.closest<HTMLElement>("[data-contact-camera]");
    if (!board || !rig) return;
    const resize = () => {
      board.style.transform = window.matchMedia("(max-width: 800px)").matches ? "" :
        getFaqBoardTransform(rig.clientWidth, rig.clientHeight, board.offsetWidth, board.offsetHeight);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(board);
    observer.observe(rig);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!selected || !dialog) return;
    const lenis = getLenisInstance();
    const wasStopped = lenis?.isStopped;
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    lenis?.stop();
    closingRef.current = false;
    dialog.showModal();
    return () => {
      animationRef.current?.cancel();
      dialog.close();
      document.documentElement.style.overflow = overflow;
      if (!wasStopped) lenis?.start();
    };
  }, [selected]);

  function close() {
    const dialog = dialogRef.current;
    if (!dialog || closingRef.current) return;
    closingRef.current = true;
    const finish = () => setSelected(null);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { finish(); return; }
    animationRef.current = dialog.animate([
      { opacity: 1, transform: "translateY(0) scale(1)" },
      { opacity: 0, transform: "translateY(12px) scale(.98)" },
    ], { duration: 200, easing: "ease-in", fill: "forwards" });
    animationRef.current.onfinish = finish;
  }

  return (
    <>
      <aside ref={boardRef} className={styles.faqBoard} data-contact-background aria-labelledby="contact-board-heading">
        <span className={styles.boardEyebrow}><T>Οδηγός ασθενών</T></span>
        <h2 id="contact-board-heading"><T>Συχνές ερωτήσεις</T></h2>
        <ul>
          {CONTACT_FAQS.slice(0, 3).map(item => <li key={item.id}>
            <button type="button" aria-haspopup="dialog" onClick={() => setSelected(item.id)}>
              <T>{item.question}</T><ArrowUpRight size={15} aria-hidden="true" />
            </button>
          </li>)}
        </ul>
        <button type="button" className={styles.boardOpen} aria-haspopup="dialog" onClick={() => setSelected(CONTACT_FAQS[0].id)}>
          <T>Όλες οι ερωτήσεις</T><ArrowUpRight size={16} aria-hidden="true" />
        </button>
      </aside>
      <dialog ref={dialogRef} className={styles.faqDialog} aria-label={t("Συχνές ερωτήσεις")} data-lenis-prevent
        onCancel={event => { event.preventDefault(); close(); }}
        onClick={event => { if (event.target === event.currentTarget) close(); }}>
        <div className={styles.faqToolbar}>
          <span><T>Οδηγός ασθενών</T></span>
          <button type="button" onClick={close}><Minimize2 size={16} aria-hidden="true" /><T>Επιστροφή στο δωμάτιο</T></button>
        </div>
        <div className={`${styles.faqWall} ${styles.faqReader}`}>
          {selected && <ContactFaq key={selected} initialOpenId={selected} />}
        </div>
      </dialog>
    </>
  );
}
