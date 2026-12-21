"use client";

import { useEffect, useRef, useState } from "react";
import { Text as T, useLocale, useTranslator } from "@/components/i18n/locale-provider";
import { HospitalEditorialImage } from "@/components/content/hospital-editorial-image";
import { getLenisInstance } from "@/lib/scrollControl";
import { createCareCorridor, getCareCamera, getCarePanel } from "./care-corridor";
import type { CareWindow } from "./care-corridor";
import styles from "./home-cutting-edge.module.css";

const WORKFLOWS = [
  {
    title: "Εξωτερικά ιατρεία",
    body: "Προγραμματισμένη περίθαλψη σε τέσσερις τομείς, με μικτή πτέρυγα και δύο χειρουργικές αίθουσες. Ραντεβού μόνο κατόπιν προγραμματισμού, με σαφή ροή από την παραπομπή έως την εξέταση.",
    image: "/media/hospital/dental.jpg",
    alt: "Οδοντιατρικό ιατρείο του ΝΝΚ",
    altEn: "Dental clinic at the Naval Hospital of Crete",
  },
  {
    title: "Επείγοντα 24ωρο",
    body: "Ιατρείο επειγόντων χωρίς ραντεβού, με συνεχή ετοιμότητα για συμβάντα στη Σούδα και τον ΒΟΑΚ. Τηλέφωνα 28210 82538 και 28210 82414 για άμεση επικοινωνία.",
    image: "/media/hospital/ct-room.jpg",
    alt: "Σύγχρονος εξοπλισμός του ΝΝΚ",
    altEn: "Diagnostic equipment at the Naval Hospital of Crete",
  },
  {
    title: "Υπερβαρική",
    body: "Καταδυτική και υπερβαρική κάλυψη του νότιου ελλαδικού χώρου και του νοτιοανατολικού Αιγαίου. Επιχειρησιακή ετοιμότητα με σαφή όρια αρμοδιότητας και πρωτοκόλλων.",
    image: "/media/hospital/ypervariki.webp",
    alt: "Ενδεικτική απεικόνιση υπερβαρικού θαλάμου με πίνακα ελέγχου σε κλινικό χώρο",
    altEn: "Illustrative view of a hyperbaric chamber and control panel in a clinical room",
  },
  {
    title: "Νοσηλεία και φροντίδα",
    body: "Προγραμματισμένη εισαγωγή, νοσηλεία και εξιτήριο μέσω γραμματείας. Τα ηλεκτρονικά ραντεβού και η εγγραφή ασθενών εξυπηρετούνται από το επίσημο σύστημα του νοσοκομείου.",
    image: "/media/hospital/hospital-exterior.jpg",
    alt: "Το Ναυτικό Νοσοκομείο Κρήτης στη Σούδα σήμερα",
    altEn: "The Naval Hospital of Crete in Souda today",
  },
] as const;

function CarePhoto({ item }: { item: typeof WORKFLOWS[number] }) {
  const [original, setOriginal] = useState(false);
  const locale = useLocale();
  return <button type="button" className={styles.photo} data-care-window aria-pressed={original}
    aria-label={locale === "en" ? "View photograph in its original colours" : "Προβολή φωτογραφίας στα φυσικά της χρώματα"}
    onClick={() => setOriginal(value => !value)}>
    <div className={styles.photoInner}>
      <HospitalEditorialImage src={item.image} alt={locale === "en" ? item.altEn : item.alt} sizes="(max-width: 767px) 90vw, 45vw" />
    </div>
  </button>;
}

export function HomeCuttingEdge() {
  const track = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const scrollStep = useRef(0);
  const [active, setActive] = useState(-1);
  const t = useTranslator();
  const locale = useLocale();

  useEffect(() => {
    const journey = track.current, frame = viewport.current;
    if (!journey || !frame) return;
    const panels = [...frame.querySelectorAll<HTMLElement>("[data-care-panel]")];
    const render = createCareCorridor(frame.querySelector<HTMLCanvasElement>("canvas")!);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0, lastActive = -1, layoutWidth = 0, layoutHeight = 0;
    let windows: CareWindow[] = [];
    const update = () => {
      raf = 0;
      if (reduce.matches) {
        journey.style.removeProperty("height");
        panels.forEach(panel => { panel.inert = false; panel.style.removeProperty("visibility"); panel.style.removeProperty("transform"); panel.style.removeProperty("clip-path"); });
        return;
      }
      const width = frame.clientWidth, height = frame.clientHeight;
      const step = height * 1.5;
      scrollStep.current = step;
      journey.style.height = `${height + WORKFLOWS.length * step}px`;
      const elapsed = -journey.getBoundingClientRect().top;
      if (elapsed < -height || elapsed > journey.offsetHeight) return;
      const route = Math.max(0, Math.min(WORKFLOWS.length, elapsed / step));
      const camera = getCareCamera(width, height, route);
      const projections = panels.map((_, station) => getCarePanel(camera, station));
      panels.forEach((panel, station) => {
        const projection = projections[station];
        const revealReady = projection.visible && route >= station - .6 ? "true" : "false";
        if (panel.dataset.revealReady !== revealReady) panel.dataset.revealReady = revealReady;
        panel.style.width = `${projection.width}px`; panel.style.height = `${projection.height}px`;
        panel.style.setProperty("--care-window-offset", `${projection.windowOffset}px`);
        panel.style.setProperty("--care-window-offset", `${projection.windowOffset}px`);
        panel.style.transform = projection.transform; panel.style.clipPath = projection.clipPath;
        panel.style.visibility = projection.visible ? "visible" : "hidden";
        panel.inert = !projection.visible || Math.abs(route - station) > .65;
      });
      if (width !== layoutWidth || height !== layoutHeight) {
        layoutWidth = width; layoutHeight = height;
        windows = panels.flatMap((panel, station) => {
          const photo = panel.querySelector<HTMLElement>("[data-care-window]");
          if (!photo) return [];
          return [{ left: projections[station].wallLeft + photo.offsetLeft,
            top: projections[station].wallTop + photo.offsetTop, width: photo.offsetWidth, height: photo.offsetHeight }];
        });
      }
      render(camera, windows);
      const nextActive = route < .5 ? -1 : Math.min(WORKFLOWS.length - 1, Math.round(route) - 1);
      if (nextActive !== lastActive) { lastActive = nextActive; setActive(nextActive); }
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };
    const resize = new ResizeObserver(schedule);
    resize.observe(frame);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduce.addEventListener("change", schedule);
    update();
    return () => { cancelAnimationFrame(raf); resize.disconnect(); window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); reduce.removeEventListener("change", schedule); };
  }, []);

  const goTo = (index: number) => {
    const journey = track.current;
    if (!journey) return;
    const top = journey.getBoundingClientRect().top + window.scrollY + (index + 1) * scrollStep.current;
    const lenis = getLenisInstance();
    if (lenis) lenis.scrollTo(top, { duration: 1.3 });
    else window.scrollTo({ top, behavior: "smooth" });
  };

  return <section id="cutting-edge" className={styles.section} aria-labelledby="care-corridor-title">
    <div ref={track} className={styles.track}>
      <div ref={viewport} className={styles.viewport}>
        <canvas className={styles.architecture} aria-hidden="true" />
        <div className={`${styles.panel} ${styles.intro}`} data-care-panel data-reveal-ready="false">
          <p data-home-reveal="copy"><T>{"Ναυτικό Νοσοκομείο Κρήτης"}</T></p>
          <h2 id="care-corridor-title" data-home-reveal="heading" data-reveal-delay="100"><T>{"Στην αιχμή"}</T><br /><T>{"της επιχειρησιακής φροντίδας"}</T></h2>
        </div>
        {WORKFLOWS.map((item, index) => <article key={item.title} className={`${styles.panel} ${styles.station}`} data-care-panel data-reveal-ready="false" data-reverse={index % 2 === 1} aria-labelledby={`care-station-${index}`}>
          <CarePhoto item={item} />
          <div className={styles.copy}><span className={styles.marker} aria-hidden="true" /><h3 id={`care-station-${index}`} data-home-reveal="heading"><T>{item.title}</T></h3><p data-home-reveal="copy" data-reveal-delay="120"><T>{item.body}</T></p></div>
        </article>)}
        <nav className={styles.navigation} aria-label={locale === "en" ? "Explore hospital services" : "Περιήγηση στις υπηρεσίες του νοσοκομείου"}>
          {WORKFLOWS.map((item, index) => <button key={item.title} type="button" className={styles.dot} aria-label={t(item.title)} title={t(item.title)} aria-current={active === index ? "step" : undefined} onClick={() => goTo(index)}><span /></button>)}
        </nav>
      </div>
    </div>
  </section>;
}
