"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { StructureIllustration, type StructureVisualKind } from "@/components/home/structure-illustration";
import { Text as T } from "@/components/i18n/locale-provider";
import { Localized } from "@/components/i18n/localized";
import styles from "./patient-pages.module.css";

export type PatientSlide = { title?: string; body?: string };

function illustration(text: string, index: number): { kind: StructureVisualKind; title: string } {
  const value = text.toLocaleLowerCase("el");
  if (/υπερβαρ|καταδυ/.test(value)) return { kind: "hyperbaric", title: "Υπερβαρική" };
  if (/φάρμακ|φαρμακ/.test(value)) return { kind: "pharmacy", title: "Φαρμακευτική φροντίδα" };
  if (/ταυτότητα|αμκα|δικαιούχ|απόστρατ|εν ενεργεία|πολιτικό προσωπικό|συμμαχ|σύμμαχ|σούδα/.test(value)) return { kind: "eligibility", title: "Ταυτοποίηση και δικαιολογητικά" };
  if (/επείγον|διακομιδ|ασθενοφόρ|τεπ|24ωρ/.test(value)) return { kind: "emergency", title: "Συνεχής ετοιμότητα" };
  if (/χειρουργ|επέμβαση/.test(value)) return { kind: "surgery", title: "Χειρουργική φροντίδα" };
  if (/δεδομέν|φακέλου|προσωπ|συναίνεσ|εμπιστευ|δικαιώμα|οικογέν|συγγεν/.test(value)) return { kind: "rights", title: "Προστασία και σεβασμός" };
  if (/παραπεμπ|εξετάσ|εξιτήρ|έγγραφ/.test(value)) return { kind: "survey", title: "Προετοιμασία επίσκεψης" };
  if (/ραντεβού|ώρα|ωράριο|επισκεπ|ιατρείο|ιατρεία|δήλω|γραμματεία/.test(value)) return { kind: "outpatient", title: "Οργάνωση της επίσκεψης" };
  if (/κατεύθυν|σήμανσ|αναμον|όροφ|είσοδο/.test(value)) return { kind: "map", title: "Στον χώρο του νοσοκομείου" };
  return { kind: index % 2 ? "education" : "rights", title: "Φροντίδα και ενημέρωση" };
}

export function PatientInfoSlider({ items, title, ordered = false }: { items: PatientSlide[]; title: string; ordered?: boolean }) {
  const trackRef = useRef<HTMLOListElement>(null);
  const [position, setPosition] = useState({ start: true, end: false, progress: 0, active: 0, overflow: false });
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const update = () => {
      const max = track.scrollWidth - track.clientWidth;
      const width = (track.firstElementChild as HTMLElement | null)?.offsetWidth ?? 1;
      setPosition({ start: track.scrollLeft < 5, end: max - track.scrollLeft < 5, progress: max > 1 ? track.scrollLeft / max : 0, active: Math.round(track.scrollLeft / (width + 24)), overflow: max > 5 });
    };
    const resize = new ResizeObserver(update);
    resize.observe(track); track.addEventListener("scroll", update, { passive: true }); update();
    return () => { resize.disconnect(); track.removeEventListener("scroll", update); };
  }, []);
  const move = (direction: number) => {
    const track = trackRef.current;
    const first = track?.firstElementChild as HTMLElement | null;
    if (!track || !first) return;
    track.scrollBy({ left: direction * (first.offsetWidth + 24), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  const tilt = (event: PointerEvent<HTMLLIElement>) => {
    if (event.pointerType === "touch" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--object-turn", `${((event.clientX - bounds.left) / bounds.width - .5) * 16}deg`);
    event.currentTarget.style.setProperty("--object-tilt", `${-((event.clientY - bounds.top) / bounds.height - .5) * 10}deg`);
  };
  return <Localized as="div" className={styles.slider} role="region" aria-label={title} aria-roledescription="carousel">
    <ol ref={trackRef} className={styles.sliderTrack} role={ordered ? undefined : "list"} tabIndex={0}>
      {items.map((item, index) => {
        const visual = illustration(`${item.title ?? ""} ${item.body ?? ""}`, index);
        return <li className={styles.sliderCard} key={`${index}-${item.title ?? item.body}`} data-active={index === position.active} onPointerMove={tilt} onPointerLeave={event => {
          event.currentTarget.style.removeProperty("--object-turn"); event.currentTarget.style.removeProperty("--object-tilt");
        }}>
          <div className={styles.objectScene} aria-hidden="true">
            <span className={styles.objectFloor} /><span className={styles.objectShadow} />
            <div className={styles.objectDepth} data-patient-object="depth"><StructureIllustration kind={visual.kind} /></div>
            <div className={styles.objectFront} data-patient-object="front"><StructureIllustration kind={visual.kind} /></div>
          </div>
          <div className={styles.sliderCopy}>
            <h3><T>{item.title ?? visual.title}</T></h3>
            {item.body ? <p><T>{item.body}</T></p> : null}
          </div>
        </li>;
      })}
    </ol>
    {position.overflow ? <div className={styles.sliderControls}>
      <span className={styles.sliderProgress} aria-hidden="true" style={{ "--slider-progress": position.progress } as CSSProperties}><span /></span>
      <div><Localized as="button" type="button" aria-label="Προηγούμενη καρτέλα" disabled={position.start} onClick={() => move(-1)}><ArrowLeft size={21} aria-hidden="true" /></Localized>
        <Localized as="button" type="button" aria-label="Επόμενη καρτέλα" disabled={position.end} onClick={() => move(1)}><ArrowRight size={21} aria-hidden="true" /></Localized></div>
    </div> : null}
  </Localized>;
}
