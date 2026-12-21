"use client";

import { useLayoutEffect } from "react";
import { useLocale } from "@/components/i18n/locale-provider";

export function NursingReveals() {
  const locale = useLocale();
  useLayoutEffect(() => {
    const root = document.querySelector<HTMLElement>(".nursing-page");
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const animations = new Set<Animation>();
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const element = entry.target as HTMLElement;
        element.dataset.visible = "true";
        element.dataset.revealState = "visible";
        if (!reduced.matches && element.hasAttribute("data-nursing-reveal")) {
          const portrait = element.hasAttribute("data-nursing-portrait");
          const animation = element.animate(portrait ? [
            { opacity: 0, clipPath: "inset(4% 0 8%)", transform: "scale(1.035)" },
            { opacity: 1, clipPath: "inset(0%)", transform: "scale(1)" },
          ] : [
            { opacity: 0, transform: "translateY(24px)" },
            { opacity: 1, transform: "translateY(0)" },
          ], { duration: portrait ? 1000 : 700, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" });
          animations.add(animation);
          animation.onfinish = () => animations.delete(animation);
        }
        reveal.unobserve(element);
      }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0 });
    root.querySelectorAll("[data-nursing-reveal], [data-nursing-sector]").forEach(element => reveal.observe(element));
    const links = Array.from(root.querySelectorAll<HTMLAnchorElement>("nav a[href^='#nursing-']")).map(link => ({
      link, section: document.getElementById(link.hash.slice(1)),
    }));
    let frame = 0;
    const update = () => {
      frame = 0;
      const readingLine = window.innerHeight * .32;
      const current = links.find(({ section }) => {
        const bounds = section?.getBoundingClientRect();
        return bounds && bounds.top <= readingLine && bounds.bottom > readingLine;
      });
      links.forEach(({ link }) => {
        if (link === current?.link) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const resize = new ResizeObserver(schedule);
    resize.observe(root);
    const reduce = () => { if (reduced.matches) animations.forEach(animation => animation.finish()); };
    reduced.addEventListener("change", reduce);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      reveal.disconnect(); resize.disconnect();
      animations.forEach(animation => animation.cancel());
      links.forEach(({ link }) => link.removeAttribute("aria-current"));
      reduced.removeEventListener("change", reduce);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [locale]);
  return null;
}
