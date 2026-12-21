"use client";

import { useLayoutEffect } from "react";
import { useLocale } from "@/components/i18n/locale-provider";

export function PyeMotion() {
  const locale = useLocale();
  useLayoutEffect(() => {
    const root = document.querySelector<HTMLElement>(".pye-page");
    if (!root) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const animations = new Set<Animation>();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        (entry.target as HTMLElement).dataset.revealState = "visible";
        if (!motion.matches) {
          const animation = entry.target.animate([
            { opacity: 0, transform: "translateY(24px)" },
            { opacity: 1, transform: "translateY(0)" },
          ], { duration: 700, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" });
          animations.add(animation);
          animation.onfinish = () => animations.delete(animation);
        }
        observer.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0 });
    root.querySelectorAll("[data-pye-reveal]").forEach(element => observer.observe(element));

    const passage = root.querySelector<HTMLElement>("[data-pye-objectives]");
    const outcomes = Array.from(root.querySelectorAll<HTMLElement>("[data-pye-outcome]"));
    const sectionLinks = Array.from(root.querySelectorAll<HTMLAnchorElement>("[data-pye-section-link]")).map(link => ({
      link, section: document.getElementById(link.hash.slice(1)),
    }));
    let frame = 0;
    const update = () => {
      frame = 0;
      const navReadingLine = window.innerHeight * .32;
      const currentSection = sectionLinks.find(({ section }) => {
        const rect = section?.getBoundingClientRect();
        return rect && rect.top <= navReadingLine && rect.bottom > navReadingLine;
      });
      sectionLinks.forEach(({ link }) => {
        if (link === currentSection?.link) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
      if (!passage || !outcomes.length) return;
      const readingLine = window.innerHeight * .52;
      let active = 0;
      outcomes.forEach((outcome, index) => {
        if (outcome.getBoundingClientRect().top <= readingLine) active = index;
      });
      passage.dataset.pyeStep = String(active);
      passage.style.setProperty("--pye-progress", String((active + 1) / outcomes.length));
      outcomes.forEach((outcome, index) => { outcome.dataset.active = String(index === active); });
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const resize = new ResizeObserver(schedule);
    outcomes.forEach(outcome => resize.observe(outcome));
    sectionLinks.forEach(({ section }) => { if (section) resize.observe(section); });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const reduce = () => { if (motion.matches) animations.forEach(animation => animation.finish()); };
    motion.addEventListener("change", reduce);
    schedule();
    return () => {
      observer.disconnect();
      resize.disconnect();
      animations.forEach(animation => animation.cancel());
      sectionLinks.forEach(({ link }) => link.removeAttribute("aria-current"));
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", reduce);
    };
  }, [locale]);
  return null;
}
