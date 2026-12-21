"use client";
import { useCmsResolver } from "@/components/cms/provider";

import { useEffect, useRef, useState } from "react";
import { LocalizedImage as Image } from "@/components/i18n/localized";
import { Pause, Play } from "lucide-react";
import { useTranslator } from "@/components/i18n/locale-provider";
import styles from "./home-hero-video.module.css";
import { useHeroLook } from "./use-hero-look";

export function HomeHeroVideo() {
  const resolveMedia = useCmsResolver();
  const root = useRef<HTMLDivElement>(null);
  useHeroLook(root);
  const video = useRef<HTMLVideoElement>(null);
  const [choice, setChoice] = useState<"auto" | "play" | "pause">("auto");
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const t = useTranslator();

  useEffect(() => {
    const element = root.current;
    const media = video.current;
    if (!element || !media || failed) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    let visible = false;
    const update = () => {
      const allowed = choice === "play" || (choice === "auto" && !reduce.matches && !saveData);
      if (visible && allowed && !document.hidden) void media.play().catch(() => {});
      else media.pause();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }, { threshold: .05 });
    observer.observe(element);
    reduce.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      reduce.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
      media.pause();
    };
  }, [choice, failed]);

  return (
    <>
    <div ref={root} className={styles.background} data-entry-media>
      <div className={styles.lookPlane}>
      <Image src={resolveMedia("/media/hospital/nnk-hero-202612-poster.webp")}  alt="" fill preload sizes="100vw" className={styles.poster} />
      <video
        ref={video}
        className={styles.video}
        data-ready={ready && !failed}
        width={1280}
        height={720}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        onPlaying={() => { setReady(true); setPlaying(true); }}
        onPause={() => setPlaying(false)}
        onError={() => setFailed(true)}
      >
        <source src={resolveMedia("/media/hospital/nnk-hero-202612-mobile.mp4")}  media="(max-width: 767px)" type="video/mp4" />
        <source src={resolveMedia("/media/hospital/nnk-hero-202612.mp4")}  type="video/mp4" />
      </video>
      <div className={styles.shade} />
      </div>
    </div>
      {!failed && <button
        type="button"
        data-hero-control
        className={styles.toggle}
        onClick={() => setChoice(playing ? "pause" : "play")}
        aria-label={t(playing ? "Παύση βίντεο" : "Αναπαραγωγή βίντεο")}
      >
        {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
      </button>}
    </>
  );
}
