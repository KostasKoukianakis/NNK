"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

export function PatientMotion({ children, className }: { children: ReactNode; className: string }) {
  const rootRef = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const animations = new Set<Animation>();
    const seen = new WeakSet<Element>();
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting || seen.has(entry.target)) continue;
        seen.add(entry.target);
        (entry.target as HTMLElement).dataset.revealState = "visible";
        if (reduced.matches) continue;
        const object = (entry.target as HTMLElement).dataset.patientObject;
        const transform = object ? getComputedStyle(entry.target).transform : "";
        const animation = entry.target.animate(object ? [
          { opacity: 0, transform: `${transform} translate3d(-20px, 18px, -80px)` },
          { opacity: 1, transform },
        ] : [
          { opacity: 0, transform: "translateY(18px)" },
          { opacity: 1, transform: "translateY(0)" },
        ], { duration: object ? 900 : 650, delay: object === "front" ? 90 : 0, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" });
        animations.add(animation);
        animation.onfinish = () => animations.delete(animation);
      }
    }, { rootMargin: "0px 0px -4% 0px" });
    root.querySelectorAll("[data-patient-reveal], [data-patient-object]").forEach(element => reveal.observe(element));
    const links = Array.from(root.querySelectorAll<HTMLAnchorElement>("[data-patient-index] a"));
    const sections = links.map(link => ({ link, section: document.getElementById(link.hash.slice(1)) }));
    let frame = 0;
    const update = () => {
      frame = 0;
      const current = sections.find(({ section }) => {
        const bounds = section?.getBoundingClientRect();
        return bounds && bounds.top <= innerHeight * .4 && bounds.bottom > innerHeight * .4;
      });
      sections.forEach(({ link }) => {
        if (link === current?.link) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const preference = () => { if (reduced.matches) animations.forEach(animation => animation.finish()); };
    reduced.addEventListener("change", preference);
    window.addEventListener("scroll", schedule, { passive: true });
    schedule();
    return () => {
      reveal.disconnect(); animations.forEach(animation => animation.cancel()); cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule); reduced.removeEventListener("change", preference);
    };
  }, []);
  return <article ref={rootRef} className={`patient-page patient-design-page ${className}`} data-header-theme="light">{children}</article>;
}
