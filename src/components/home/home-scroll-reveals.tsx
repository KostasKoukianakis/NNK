"use client";

import { useLayoutEffect } from "react";
import "./home-scroll-reveals.css";

export function HomeScrollReveals() {
  useLayoutEffect(() => {
    const root = document.getElementById("main-content");
    if (!root) return;
    const items = [...root.querySelectorAll<HTMLElement>("[data-home-reveal]")];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let observer: IntersectionObserver | null = null;
    let gates: MutationObserver | null = null;
    const intersections = new Map<HTMLElement, boolean>();

    const reveal = (item: HTMLElement, immediate = false) => {
      if (item.dataset.revealState !== "pending") return;
      if (!immediate && (item.closest('[data-reveal-ready="false"]') || !intersections.get(item))) return;
      item.style.setProperty("--reveal-delay", `${immediate ? 0 : Number(item.dataset.revealDelay || 0)}ms`);
      item.dataset.revealState = "visible";
      observer?.unobserve(item);
      intersections.delete(item);
    };
    const reset = () => {
      observer?.disconnect();
      gates?.disconnect();
      intersections.clear();
      items.forEach(item => {
        delete item.dataset.revealState;
        item.style.removeProperty("--reveal-delay");
      });
    };
    const setup = () => {
      reset();
      if (reduce.matches) return;
      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          const item = entry.target as HTMLElement;
          intersections.set(item, entry.isIntersecting && entry.intersectionRatio >= .12);
          reveal(item);
        });
      }, { rootMargin: "0px -5% -6% -5%", threshold: [0, .12, .3, .6] });
      // Projected walls become eligible only when their camera has reached the exhibit.
      gates = new MutationObserver(() => items.forEach(item => reveal(item)));
      root.querySelectorAll("[data-reveal-ready]").forEach(gate => {
        gates!.observe(gate, { attributes: true, attributeFilter: ["data-reveal-ready"] });
      });
      items.forEach(item => {
        item.dataset.revealState = "pending";
        observer!.observe(item);
      });
    };
    const onFocus = (event: FocusEvent) => {
      if (event.target instanceof Element) {
        const item = event.target.closest<HTMLElement>("[data-home-reveal]");
        if (item) reveal(item, true);
      }
    };
    setup();
    reduce.addEventListener("change", setup);
    root.addEventListener("focusin", onFocus);
    return () => {
      reset();
      reduce.removeEventListener("change", setup);
      root.removeEventListener("focusin", onFocus);
    };
  }, []);

  return null;
}
