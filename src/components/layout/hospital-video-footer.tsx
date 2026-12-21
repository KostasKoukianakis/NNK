"use client";
import { useCmsResolver } from "@/components/cms/provider";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { usePathname } from "next/navigation";
import { Text as T, useTranslator } from "@/components/i18n/locale-provider";
import { LocalizedLink as Link } from "@/components/i18n/localized";
import { getFooterJourney } from "@/lib/content/footer-journeys";

export function HospitalVideoFooter() {
  const resolveMedia = useCmsResolver();
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [choice, setChoice] = useState<"auto" | "play" | "pause">("auto");
  const [playing, setPlaying] = useState(false);
  const t = useTranslator();
  const pathname = usePathname();
  const journey = getFooterJourney(pathname);

  useEffect(() => {
    const element = root.current;
    const footer = document.getElementById("footer-links");
    if (!element || !footer) return;
    const message = element.querySelector<HTMLElement>(".hospital-video-message");
    let frame = 0;
    const update = () => {
      frame = 0;
      const progress = Math.max(0, Math.min(1, (window.innerHeight - footer.getBoundingClientRect().top) / (window.innerHeight * .55)));
      element.style.setProperty("--film-message-opacity", String(1 - progress));
      element.style.setProperty("--film-message-scale", String(1 - progress * .06));
      if (message) message.inert = progress === 1;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(footer);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname]);

  useEffect(() => {
    const element = root.current;
    const media = video.current;
    if (!element || !media) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const roomExperience = element.closest<HTMLElement>("[data-room-experience]");
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    let visible = false;
    const update = () => {
      const roomVisible = !roomExperience || roomExperience.dataset.enhanced !== "true" || roomExperience.dataset.cameraActive === "true";
      if (visible && roomVisible && choice !== "pause" && (choice === "play" || (!reduce.matches && !saveData)) && !document.hidden) {
        if (media.paused) void media.play().catch(() => {});
      } else if (!media.paused) media.pause();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }, { threshold: 0.05 });
    // The room's perpendicular wall has unreliable intersection bounds before the turn.
    observer.observe(roomExperience ?? element);
    const roomObserver = new MutationObserver(update);
    if (roomExperience) roomObserver.observe(roomExperience, { attributes: true, attributeFilter: ["data-camera-active", "data-enhanced"] });
    media.addEventListener("play", update);
    reduce.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    roomExperience?.addEventListener("room-camera-change", update);
    return () => {
      observer.disconnect();
      roomObserver.disconnect();
      media.removeEventListener("play", update);
      reduce.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
      roomExperience?.removeEventListener("room-camera-change", update);
      media.pause();
    };
  }, [choice]);

  return (
    <div ref={root} id="hospital-film" className="hospital-video-footer" data-header-theme="dark">
      <video ref={video} muted loop playsInline preload="none" poster={resolveMedia("/media/hospital/nnk-footer-202612-poster.webp")}  aria-hidden="true" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}>
        <source src={resolveMedia("/media/hospital/nnk-footer-202612.mp4")}  type="video/mp4" />
      </video>
      <div className="hospital-video-shade" />
      <div className="hospital-video-message">
        <p><T>{journey.eyebrow}</T></p>
        <h2><span><T>{journey.heading[0]}</T></span><span><T>{journey.heading[1]}</T></span></h2>
        <Link href={journey.href} className="hospital-video-link"><T>{journey.label}</T><ArrowUpRight size={22} aria-hidden="true" /></Link>
      </div>
      <button type="button" className="hospital-video-toggle" onClick={() => setChoice(playing ? "pause" : "play")} aria-label={t(playing ? "Παύση βίντεο" : "Αναπαραγωγή βίντεο")}>
        {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
      </button>
    </div>
  );
}
