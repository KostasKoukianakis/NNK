"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

export function OrganizationMotion({ children, className }: { children: ReactNode; className: string }) {
  const rootRef = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const animations = new Set<Animation>();
    const seen = new WeakSet<Element>();
    const activeArt = new Set<HTMLElement>();
    const syncArt = () => root.querySelectorAll<HTMLElement>("[data-org-art]").forEach(element => {
      element.dataset.running = String(activeArt.has(element) && !document.hidden && !reduced.matches);
    });
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const element = entry.target as HTMLElement;
        if (element.hasAttribute("data-org-art")) {
          if (entry.isIntersecting) activeArt.add(element);
          else activeArt.delete(element);
        }
        if (!entry.isIntersecting || seen.has(element)) continue;
        seen.add(element);
        element.dataset.revealState = "visible";
        if (reduced.matches || !element.hasAttribute("data-org-reveal")) continue;
        const media = element.hasAttribute("data-org-media");
        const animation = element.animate(media ? [
          { opacity: 0, clipPath: "inset(5% 0 5%)", transform: "scale(1.035)" },
          { opacity: 1, clipPath: "inset(0%)", transform: "scale(1)" },
        ] : [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "translateY(0)" }],
        { duration: media ? 1000 : 700, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" });
        animations.add(animation);
        animation.onfinish = () => animations.delete(animation);
      }
      syncArt();
    }, { threshold: 0, rootMargin: "0px 0px -5% 0px" });
    root.querySelectorAll("[data-org-reveal], [data-org-art]").forEach(element => observer.observe(element));

    const links = Array.from(root.querySelectorAll<HTMLAnchorElement>("[data-org-index] a[href^='#']"));
    const targets = links.map(link => ({ link, section: root.querySelector<HTMLElement>(link.hash) }));
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = innerHeight * .35;
      const current = targets.find(({ section }) => {
        const bounds = section?.getBoundingClientRect();
        return bounds && bounds.top <= line && bounds.bottom > line;
      });
      targets.forEach(({ link }) => {
        if (link === current?.link) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const resize = new ResizeObserver(schedule);
    resize.observe(root);
    window.addEventListener("scroll", schedule, { passive: true });
    const preference = () => {
      if (reduced.matches) animations.forEach(animation => animation.finish());
      syncArt();
    };
    reduced.addEventListener("change", preference);
    document.addEventListener("visibilitychange", syncArt);
    schedule();
    return () => {
      observer.disconnect(); resize.disconnect();
      animations.forEach(animation => animation.cancel()); cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      reduced.removeEventListener("change", preference); document.removeEventListener("visibilitychange", syncArt);
    };
  }, []);
  return <article ref={rootRef} className={`organization-service-page ${className}`} data-header-theme="light">{children}</article>;
}
