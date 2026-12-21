"use client";

import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useLocale } from "@/components/i18n/locale-provider";
import { getLenisInstance } from "@/lib/scrollControl";

gsap.registerPlugin(ScrollTrigger, SplitText);

export function HospitalMotion() {
  const locale = useLocale();
  useLayoutEffect(() => {
    const root = document.querySelector<HTMLElement>(".hospital-page");
    if (!root) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const entries: { element: HTMLElement; clone: HTMLElement; color: string; position: string; split: SplitText }[] = [];
      const titles = ".hospital-hero-title, .hospital-hero-title-on-image, .hospital-mission-title > span, .hospital-team-title";
      const paragraphs = ".hospital-hero-lead, .hospital-mission-intro, .hospital-mission-follow p";
      for (const element of root.querySelectorAll<HTMLElement>(`${titles}, ${paragraphs}`)) {
        const title = element.matches(titles);
        const color = element.style.color;
        const position = element.style.position;
        const computed = getComputedStyle(element);
        const clone = document.createElement("span");
        clone.className = element.className;
        clone.append(...Array.from(element.childNodes, node => node.cloneNode(true)));
        clone.dataset.textReady = "true";
        clone.removeAttribute("id");
        clone.setAttribute("aria-hidden", "true");
        Object.assign(clone.style, { position: "absolute", inset: "0", width: "100%", maxWidth: "none", height: "100%", margin: "0", color: computed.color, pointerEvents: "none" });
        // Keep React's children in place, including during hot updates and language changes.
        if (computed.position === "static") element.style.position = "relative";
        element.style.color = "transparent";
        element.appendChild(clone);
        const split = SplitText.create(clone, {
          type: title ? "lines,words,chars" : "lines",
          mask: "lines",
          autoSplit: true,
          ignore: ".sr-only",
          onSplit(self) {
            element.dataset.textReady = "true";
            return gsap.from(title ? self.chars : self.lines, {
              yPercent: 100, opacity: 0, duration: .85,
              stagger: title ? .018 : .075, ease: "power4.out",
              scrollTrigger: { trigger: element, start: "top 90%", once: true },
            });
          },
        });
        entries.push({ element, clone, color, position, split });
      }
      gsap.fromTo(root.querySelectorAll(".hospital-stairs span"), { scaleX: 0, transformOrigin: "left center" }, {
        scaleX: 1, stagger: { each: .14, from: "end" }, ease: "none",
        scrollTrigger: { trigger: root.querySelector(".hospital-stairs"), start: "top bottom", end: "bottom 45%", scrub: true },
      });
      root.querySelectorAll<HTMLElement>(".hospital-milestone").forEach((item, index) => {
        const copy = item.querySelector<HTMLElement>(".hospital-milestone-copy");
        const rotation = [-41, 0, 51, 0, -24, 18][index];
        const scrollTrigger = { trigger: item, start: "top bottom", end: "top 25%", scrub: true };
        // Move the photo and caption together so neither can mask the other.
        gsap.from(item.querySelector(".hospital-milestone-content"), {
          y: index === 2 ? 420 : index % 2 ? 280 : 360,
          ease: "power2.out", scrollTrigger,
        });
        gsap.from(item.querySelector(".hospital-milestone-media"), {
          rotation, transformOrigin: rotation < 0 ? "left bottom" : "right bottom",
          ease: "power2.out", scrollTrigger,
        });
        gsap.from(item.querySelectorAll(".hospital-milestone-copy > *"), {
          y: 30, opacity: 0, duration: .8, stagger: .1,
          scrollTrigger: { trigger: item, start: () => `top+=${copy?.offsetTop ?? 0} 85%`, once: true },
        });
      });
      gsap.from(root.querySelectorAll(".hospital-person"), {
        opacity: 0, duration: .9, stagger: .08,
        scrollTrigger: { trigger: root.querySelector(".hospital-team-grid"), start: "top 85%", once: true },
      });
      return () => {
        for (const { element, clone, color, position, split } of entries) {
          split.kill();
          split.revert();
          clone.remove();
          element.style.color = color;
          element.style.position = position;
          delete element.dataset.textReady;
        }
      };
    });
    getLenisInstance()?.resize();
    ScrollTrigger.refresh();
    const restore = () => media.revert();
    window.addEventListener("nnk:before-locale-change", restore);
    return () => {
      window.removeEventListener("nnk:before-locale-change", restore);
      restore();
    };
  }, [locale]);
  return null;
}
