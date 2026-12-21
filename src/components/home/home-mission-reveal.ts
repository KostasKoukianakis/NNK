"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { useLocale } from "@/components/i18n/locale-provider";

gsap.registerPlugin(SplitText);

export function useMissionReveal(
  sectionRef: RefObject<HTMLElement | null>,
  ready: boolean,
  reducedMotion: boolean | null,
) {
  const locale = useLocale();
  const readyRef = useRef(ready);
  const revealRef = useRef<(() => void) | null>(null);
  const revealed = useRef(new WeakSet<HTMLElement>());

  useLayoutEffect(() => {
    readyRef.current = ready;
    revealRef.current?.();
  }, [ready]);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const entries = Array.from(section.querySelectorAll<HTMLElement>("[data-mission-lines]")).map((element) => ({
      element,
      originalNodes: Array.from(element.childNodes),
      split: null as SplitText | null,
      tween: null as gsap.core.Tween | null,
    }));
    const finished = { yPercent: 0, scale: 1, opacity: 1, clipPath: "inset(-10% -10% -10%)" };
    const hidden = {
      yPercent: 80,
      scale: .96,
      opacity: 0,
      clipPath: "inset(-10% -10% 110%)",
      transformOrigin: "left center",
    };
    const reveal = () => {
      if (!readyRef.current) {
        for (const entry of entries) {
          if (!entry.split || !revealed.current.has(entry.element)) continue;
          revealed.current.delete(entry.element);
          entry.tween?.kill();
          entry.tween = gsap.to(entry.split.lines, { ...hidden, duration: .2, ease: "power2.in" });
        }
        return;
      }
      for (const entry of entries) {
        const rect = entry.element.getBoundingClientRect();
        if (!entry.split || revealed.current.has(entry.element) || rect.top > window.innerHeight * .92) continue;
        revealed.current.add(entry.element);
        entry.tween?.kill();
        entry.tween = gsap.to(entry.split.lines, {
          ...finished,
          duration: .85,
          delay: Number(entry.element.dataset.missionLines) * .08,
          stagger: .085,
          ease: "power3.out",
          clearProps: "transform,opacity,clipPath",
        });
      }
    };

    for (const entry of entries) {
      // Split clones so React's text nodes retain their content and identity.
      entry.element.replaceChildren(...entry.originalNodes.map((node) => node.cloneNode(true)));
      entry.split = SplitText.create(entry.element, {
        type: "lines",
        autoSplit: true,
        onSplit(split) {
          entry.tween?.kill();
          gsap.set(split.lines, revealed.current.has(entry.element) ? finished : hidden);
          entry.element.dataset.textReady = "true";
        },
      });
    }

    const observer = new IntersectionObserver(reveal, { rootMargin: "0px 0px -8% 0px" });
    entries.forEach(({ element }) => observer.observe(element));
    revealRef.current = reveal;
    reveal();

    let restored = false;
    const restore = () => {
      if (restored) return;
      restored = true;
      observer.disconnect();
      revealRef.current = null;
      for (const entry of entries) {
        entry.tween?.kill();
        entry.split?.kill();
        entry.split?.revert();
        // Restore React's original text nodes before the locale provider updates them.
        entry.element.replaceChildren(...entry.originalNodes);
        delete entry.element.dataset.textReady;
      }
    };
    window.addEventListener("nnk:before-locale-change", restore);
    return () => {
      window.removeEventListener("nnk:before-locale-change", restore);
      restore();
    };
  }, [locale, reducedMotion, sectionRef]);
}
