"use client";

import { useLayoutEffect, useRef, useState, type FocusEvent, type MouseEvent, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { Cross, Maximize2, Users, X } from "lucide-react";
import { Text as T } from "@/components/i18n/locale-provider";
import { Localized, LocalizedImage as Image, LocalizedLink as Link } from "@/components/i18n/localized";
import { ComputerTerminal } from "@/components/contact/contact-room";
import { useReceptionLook } from "@/components/contact/use-reception-look";
import type { InfoPageContent } from "@/lib/content/patient-pages";
import { getLenisInstance } from "@/lib/scrollControl";
import { PharmacyCounter, PharmacyRoomArt } from "./pharmacy-room-art";
import room from "@/components/contact/contact-room.module.css";
import reception from "@/components/contact/reception-contact.module.css";
import styles from "./pharmacy-room.module.css";

type Detail = "stock" | "clinical" | "team" | "all";
type Preview = "stock" | "team";
const LABELS: Record<Detail, string> = {
  stock: "Προμήθεια και αποθήκη",
  clinical: "Κλινική υποστήριξη",
  team: "Η ομάδα του φαρμακείου",
  all: "Το νοσοκομειακό φαρμακείο",
};

function withoutHeading(text = "") {
  const colon = text.indexOf(":");
  return colon === -1 ? text : text.slice(colon + 1).trim();
}

export function PharmacyRoomView({ content }: { content: InfoPageContent }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const returnFocus = useRef<HTMLButtonElement | null>(null);
  const preparing = useRef(false);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const previewAnchor = useRef<HTMLButtonElement | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const previewTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { prepareView, restoreView } = useReceptionLook(rootRef, sceneRef);
  const duties = content.sections.flatMap(section => section.body ?? []);

  const keepPreview = () => { if (previewTimer.current) clearTimeout(previewTimer.current); };
  const hidePreview = () => { keepPreview(); setPreview(null); };
  const hidePreviewSoon = () => { keepPreview(); previewTimer.current = setTimeout(() => setPreview(null), 160); };
  const showPreview = (key: Preview, button: HTMLButtonElement) => {
    keepPreview();
    previewAnchor.current = button;
    setPreview(key);
  };

  useLayoutEffect(() => () => { if (previewTimer.current) clearTimeout(previewTimer.current); }, []);

  useLayoutEffect(() => {
    const close = () => { if (previewTimer.current) clearTimeout(previewTimer.current); setPreview(null); };
    window.addEventListener("nnk-room-camera-start", close);
    return () => window.removeEventListener("nnk-room-camera-start", close);
  }, []);

  useLayoutEffect(() => {
    if (!preview || detail) return;
    let frame = 0;
    const paint = () => {
      const tip = previewRef.current;
      const anchor = previewAnchor.current;
      if (!tip || !anchor?.isConnected) return;
      const marker = anchor.querySelector("[data-info-marker]") ?? anchor;
      const bounds = marker.getBoundingClientRect();
      const fitsLeft = bounds.left - 14 - tip.offsetWidth >= 16;
      const fitsRight = bounds.right + 14 + tip.offsetWidth <= window.innerWidth - 16;
      const leftSide = fitsLeft && (bounds.left > window.innerWidth * .55 || !fitsRight);
      const beside = leftSide || fitsRight;
      const left = beside ? (leftSide ? bounds.left - tip.offsetWidth - 14 : bounds.right + 14) : bounds.left + bounds.width / 2 - tip.offsetWidth / 2;
      const top = beside ? bounds.top - 20
        : bounds.bottom + 14 + tip.offsetHeight <= window.innerHeight - 16 ? bounds.bottom + 14 : bounds.top - tip.offsetHeight - 14;
      tip.style.left = `${Math.max(16, Math.min(left, window.innerWidth - tip.offsetWidth - 16))}px`;
      tip.style.top = `${Math.max(16, Math.min(top, window.innerHeight - tip.offsetHeight - 16))}px`;
      tip.style.visibility = "visible";
      tip.dataset.side = leftSide ? "left" : "right";
      frame = requestAnimationFrame(paint);
    };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") setPreview(null); };
    paint();
    document.addEventListener("keydown", escape);
    return () => { cancelAnimationFrame(frame); document.removeEventListener("keydown", escape); };
  }, [preview, detail]);

  useLayoutEffect(() => {
    const header = document.querySelector<HTMLElement>("header.site-chrome");
    if (!header) return;
    const resize = () => rootRef.current?.style.setProperty("--contact-header-height", `${header.offsetHeight}px`);
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (!detail) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const lenis = getLenisInstance();
    const wasStopped = lenis?.isStopped;
    const overflow = document.documentElement.style.overflow;
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    dialog.showModal();
    return () => {
      dialog.close();
      document.documentElement.style.overflow = overflow;
      if (!wasStopped) lenis?.start();
    };
  }, [detail]);

  async function openDetail(key: Detail, button: HTMLButtonElement) {
    if (preparing.current || detail) return;
    hidePreview();
    preparing.current = true;
    returnFocus.current = button;
    await prepareView();
    preparing.current = false;
    if (rootRef.current?.isConnected) setDetail(key);
  }

  const closeDetail = () => dialogRef.current?.close();
  const closed = () => {
    setDetail(null);
    restoreView();
    returnFocus.current?.focus({ preventScroll: true });
  };

  const infoEvents = (key: Preview) => ({
    onPointerEnter: (event: PointerEvent<HTMLButtonElement>) => { if (event.pointerType === "mouse") showPreview(key, event.currentTarget); },
    onPointerLeave: hidePreviewSoon,
    onFocus: (event: FocusEvent<HTMLButtonElement>) => showPreview(key, event.currentTarget),
    onBlur: hidePreviewSoon,
    onClick: (event: MouseEvent<HTMLButtonElement>) => void openDetail(key, event.currentTarget),
  });

  return <div ref={rootRef} className={`${room.room} ${styles.pharmacy}`} data-contact-room data-room-geometry="pharmacy" data-header-theme="dark">
    <section ref={sceneRef} className={styles.scene} aria-labelledby="pharmacy-heading" aria-describedby="pharmacy-instruction">
      <div className={styles.viewpoint}>
        <div className={styles.camera} data-contact-camera>
          <PharmacyRoomArt />

          <header className={styles.heading} data-contact-background>
            <h1 id="pharmacy-heading"><T>Νοσοκομειακό φαρμακείο</T></h1>
            <p id="pharmacy-instruction"><T>Ανακαλύψτε τη φροντίδα πίσω από το φάρμακο. Επιλέξτε ένα σημείο του χώρου.</T></p>
          </header>

          <Localized as="button" type="button" className={`${styles.infoPoint} ${styles.stock}`} aria-label="Προμήθεια και αποθήκη — ανοίξτε τις πληροφορίες" aria-haspopup="dialog" aria-describedby={preview === "stock" && !detail ? "pharmacy-info-preview" : undefined} {...infoEvents("stock")} data-contact-background>
            <span aria-hidden="true">i</span>
          </Localized>

          <div className={styles.nurse} data-contact-background>
            <Localized as="button" type="button" className={styles.nurseButton} aria-label="Η ομάδα του φαρμακείου — ανοίξτε τις πληροφορίες" aria-haspopup="dialog" aria-describedby={preview === "team" && !detail ? "pharmacy-info-preview" : undefined} {...infoEvents("team")}>
              <Image src="/media/hospital/corridor-blueprint/02-nurse-tablet.webp" alt="" fill loading="eager" sizes="(max-width: 800px) 130px, 18vw" className={styles.nurseImage} />
              <span className={styles.infoBadge} data-info-marker aria-hidden="true">i</span>
            </Localized>
          </div>

          <div className={styles.fridgeLabel} aria-hidden="true"><Cross size={18} strokeWidth={1} /><T>Φύλαξη φαρμάκων</T></div>
          <PharmacyCounter />

          <div className={styles.workstation}>
            <ComputerTerminal furniture={false} projection="left" kind="faq" previewControl="hint" title="Φαρμακευτική περίθαλψη" eyebrow="Νοσοκομειακό φαρμακείο" openLabel="Δείτε την περίθαλψη" closeLabel="Επιστροφή στο φαρμακείο" prepareView={() => { hidePreview(); return prepareView(); }} restoreView={restoreView} housingLabel={
              <nav className={`${reception.monitorSticker} ${styles.monitorNote}`} aria-label="Χρήσιμοι σύνδεσμοι">
                <Link href="/p/organosi/farmakeftiki"><T>Φαρμακευτική Υπηρεσία</T></Link>
                <Link href="/contact"><T>Επικοινωνία</T></Link>
              </nav>
            }>
              <div className={styles.careContent}>
                <section><Cross size={23} strokeWidth={1.2} aria-hidden="true" /><h3><T>Νοσηλευόμενοι</T></h3><p><T>{withoutHeading(duties[1])}</T></p></section>
                <section><Users size={23} strokeWidth={1.2} aria-hidden="true" /><h3><T>Εξωτερικοί ασθενείς</T></h3><p><T>{withoutHeading(duties[2])}</T></p></section>
                <p className={styles.careNote}><T>{content.lead[0]}</T></p>
              </div>
            </ComputerTerminal>
          </div>

          <nav className={styles.roomNav} aria-label="Πληροφορίες φαρμακείου" data-contact-background>
            <button type="button" onClick={event => void openDetail("all", event.currentTarget)} aria-haspopup="dialog"><Maximize2 size={15} aria-hidden="true" /><T>Όλες οι πληροφορίες</T></button>
          </nav>
        </div>
      </div>
    </section>

    {preview && !detail && createPortal(
      <div ref={previewRef} id="pharmacy-info-preview" role="tooltip" className={styles.infoPreview} onPointerEnter={keepPreview} onPointerLeave={hidePreviewSoon}>
        <h2><T>{LABELS[preview]}</T></h2>
        <p><T>{withoutHeading(duties[preview === "stock" ? 0 : 4])}</T></p>
      </div>, document.body,
    )}

    <dialog ref={dialogRef} className={styles.dialog} aria-labelledby="pharmacy-detail-title" data-lenis-prevent="true" onClose={closed} onClick={event => {
      if (event.target !== event.currentTarget) return;
      const bounds = event.currentTarget.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeDetail();
    }}>
      <div className={styles.dialogToolbar}><span><T>Νοσοκομειακό φαρμακείο</T></span><button type="button" onClick={closeDetail}><X size={18} aria-hidden="true" /><T>Επιστροφή στο δωμάτιο</T></button></div>
      <div className={styles.dialogBody}>
        <p className={styles.eyebrow}><T>Φαρμακευτική Υπηρεσία / ΝΝΚ</T></p>
        <h2 id="pharmacy-detail-title"><T>{LABELS[detail ?? "all"]}</T></h2>
        {detail === "all" ? <>
          {content.lead.map(text => <p key={text} className={styles.lead}><T>{text}</T></p>)}
          {duties.map((text, index) => <section key={text} className={styles.detailSection}>
            <h3><T>{["Προμήθεια και αποθήκη", "Φαρμακευτική περίθαλψη νοσηλευομένων", "Εξυπηρέτηση εξωτερικών ασθενών", "Κλινική υποστήριξη", "Η ομάδα του φαρμακείου"][index] ?? content.sections[0].title}</T></h3>
            <p><T>{withoutHeading(text)}</T></p>
          </section>)}
        </> : <p className={styles.lead}><T>{withoutHeading(duties[detail === "stock" ? 0 : detail === "clinical" ? 3 : 4])}</T></p>}
        <Link className={styles.parentLink} href="/p/organosi/farmakeftiki"><T>Γνωρίστε τη Φαρμακευτική Υπηρεσία</T></Link>
      </div>
    </dialog>
  </div>;
}
