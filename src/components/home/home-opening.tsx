"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { LocalizedImage as Image } from "@/components/i18n/localized";
import { Text as T } from "@/components/i18n/locale-provider";
import styles from "./home-opening.module.css";
import { getHospitalEntry, getHospitalEntryWall } from "./hospital-entry";
import { createHospitalEntryLines } from "./hospital-entry-lines";
import { getMissionCamera } from "./mission-corridor";
import { getMissionJourney } from "./mission-journey";
import { attachHomeLook, HOME_LOOK_EVENT, readHomeLook } from "./home-look";

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => value * value * (3 - 2 * value);
const MissionReadyContext = createContext(true);
const OpeningHeroContext = createContext<ReactNode>(null);

export function useMissionReady() {
  return useContext(MissionReadyContext);
}

export function HomeOpeningScene() {
  const hero = useContext(OpeningHeroContext);
  if (!hero) return null;
  return (
    <>
      <div className={styles.heroLayer} data-opening-hero>{hero}</div>
      <div className={styles.entry} data-hospital-entry aria-hidden="true">
        <div className={styles.doors}>
          <div className={`${styles.door} ${styles.doorLeft}`} />
          <div className={`${styles.door} ${styles.doorRight}`} />
        </div>
      </div>
      <canvas className={styles.entryLinework} data-entry-linework aria-hidden="true" />
      <div className={styles.entryWall} data-entry-wall-details aria-hidden="true">
        <div className={styles.entryIdentity}>
          <Image src="/media/hospital/nnk.png" width={200} height={232} alt="" sizes="80px" className={styles.entryEmblem} />
          <span className={styles.entryName}><T>Ναυτικό Νοσοκομείο Κρήτης</T></span>
        </div>
        <div className={styles.entryLight} />
        <div className={styles.receptionSign}>
          <span><T>Υποδοχή</T></span>
          <svg viewBox="0 0 32 16" fill="none"><path d="M1 8h28M22 1l7 7-7 7" /></svg>
        </div>
      </div>
    </>
  );
}

export function HomeOpening({ hero, children }: { hero: ReactNode; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [missionReady, setMissionReady] = useState(false);

  useEffect(() => {
    const element = root.current;
    const frame = element?.querySelector<HTMLElement>("[data-mission-viewport]");
    const heroLayer = element?.querySelector<HTMLElement>("[data-opening-hero]");
    const linework = element?.querySelector<HTMLCanvasElement>("[data-entry-linework]");
    if (!element || !frame || !heroLayer || !linework) return;
    const renderLines = createHospitalEntryLines(linework);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;

    const update = () => {
      raf = 0;
      if (reduce.matches) {
        element.removeAttribute("style");
        heroLayer.inert = false;
        setMissionReady(true);
        return;
      }

      // Use the sticky frame's stable height so mobile browser chrome cannot shift the transition.
      const elapsed = -element.getBoundingClientRect().top;
      const progress = clamp(elapsed / Math.max(1, frame.offsetHeight));
      const fade = smooth(clamp(progress / .2));
      const closing = smooth(clamp((progress - .04) / .34));
      const timeline = getMissionJourney(frame.clientWidth, frame.offsetHeight, elapsed, 0);
      const camera = getMissionCamera(frame.clientWidth, frame.offsetHeight, timeline.cameraTravel, timeline.turn, readHomeLook(frame));
      const entry = getHospitalEntry(frame.clientWidth, frame.offsetHeight, camera);
      const wall = getHospitalEntryWall(frame.clientWidth, frame.offsetHeight, camera);
      renderLines(frame.clientWidth, frame.offsetHeight, camera, closing, smooth(clamp(progress / .08)));
      element.style.setProperty("--entry-wall-transform", wall.transform);
      element.style.setProperty("--entry-wall-clip", wall.clipPath);
      element.style.setProperty("--entry-wall-visibility", wall.visible ? "visible" : "hidden");
      element.style.setProperty("--entry-wall-width", `${wall.width}px`);
      element.style.setProperty("--entry-wall-height", `${wall.height}px`);
      element.style.setProperty("--entry-detail-unit", `${frame.offsetHeight}px`);
      element.style.setProperty("--entry-transform", entry.transform);
      element.style.setProperty("--entry-clip", entry.clipPath);
      element.style.setProperty("--entry-visibility", entry.visible ? "visible" : "hidden");
      element.style.setProperty("--entry-width", `${entry.width}px`);
      element.style.setProperty("--entry-height", `${entry.height}px`);
      element.style.setProperty("--entry-frame-opacity", String(smooth(clamp(progress / .08))));
      element.style.setProperty("--entry-door-shift", `${(1 - closing) * 104}%`);
      element.style.setProperty("--entry-glass-opacity", String(smooth(clamp((progress - .28) / .34))));
      element.style.setProperty("--hero-copy-opacity", String(1 - fade));
      element.style.setProperty("--hero-copy-y", `${-fade * 40}px`);
      element.style.setProperty("--entry-kicker", String(smooth(clamp((progress - .84) / .06))));
      element.style.setProperty("--entry-title", String(smooth(clamp((progress - .88) / .07))));
      element.style.setProperty("--entry-lead", String(smooth(clamp((progress - .93) / .07))));
      setMissionReady(progress >= .84);
      heroLayer.inert = progress >= .2;
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const observer = new ResizeObserver(schedule);
    const detachLook = attachHomeLook(frame);
    frame.addEventListener(HOME_LOOK_EVENT, schedule);
    observer.observe(frame);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduce.addEventListener("change", schedule);
    update();

    return () => {
      frame.removeEventListener(HOME_LOOK_EVENT, schedule);
      detachLook();
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduce.removeEventListener("change", schedule);
      element.removeAttribute("style");
      heroLayer.inert = false;
    };
  }, []);

  return (
    <div ref={root} className={styles.opening}>
      <OpeningHeroContext.Provider value={hero}>
        <MissionReadyContext.Provider value={missionReady}>{children}</MissionReadyContext.Provider>
      </OpeningHeroContext.Provider>
    </div>
  );
}
