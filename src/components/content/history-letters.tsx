"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLocale } from "@/components/i18n/locale-provider";

gsap.registerPlugin(ScrollTrigger);

const SELECTOR = [
  ".op-title-above",
  ".op-title-on-band",
  ".op-display-split > span",
  ".op-hero-lead",
  ".op-label",
  ".op-label-code",
  ".hist-col",
  ".hist-year",
  ".hist-mile-label",
  ".hist-mile-body",
].join(", ");

/**
 * OCI title animation: each letter rises out of its line
 * (yPercent 100 → 0, opacity 0 → 1, power4.out, top 80%).
 */
export function HistoryLetters() {
  const locale = useLocale();
  const previousLocale = useRef(locale);
  useEffect(() => {
    const languageChanged = previousLocale.current !== locale;
    previousLocale.current = locale;
    const root = document.querySelector(".history-page");
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const originals = new Map<HTMLElement, Node[]>();
    let ctx: gsap.Context | null = null;
    let cancelled = false;

    const split = (el: HTMLElement) => {
      const text = el.textContent ?? "";
      if (!text.trim()) return [];
      originals.set(el, Array.from(el.childNodes));
      el.setAttribute("role", "text");
      el.replaceChildren();

      const chars: HTMLSpanElement[] = [];
      const units: HTMLElement[] = [];
      let word: HTMLSpanElement | null = null;

      const openWord = () => {
        word = document.createElement("span");
        word.className = "hist-word";
        el.appendChild(word);
        units.push(word);
      };

      for (const ch of text) {
        if (ch === " " || ch === "\n") {
          word = null;
          const space = document.createElement("span");
          space.className = "hist-char";
          space.textContent = ch === "\n" ? " " : " ";
          el.appendChild(space);
          chars.push(space);
          units.push(space);
          continue;
        }
        if (!word) openWord();
        const span = document.createElement("span");
        span.className = "hist-char";
        span.textContent = ch;
        word!.appendChild(span);
        chars.push(span);
      }

      const lines: HTMLElement[][] = [];
      let bucket: HTMLElement[] = [];
      let top = Number.NaN;
      for (const unit of units) {
        const next = unit.offsetTop;
        if (bucket.length === 0 || Math.abs(next - top) < 2) {
          bucket.push(unit);
          top = next;
        } else {
          lines.push(bucket);
          bucket = [unit];
          top = next;
        }
      }
      if (bucket.length) lines.push(bucket);

      const inners: HTMLElement[] = [];
      for (const line of lines) {
        const mask = document.createElement("span");
        mask.className = "hist-line";
        const inner = document.createElement("span");
        inner.className = "hist-line-in";
        line[0].before(mask);
        mask.appendChild(inner);
        for (const unit of line) inner.appendChild(unit);
        inners.push(inner);
      }
      // A long paragraph is hundreds of letters. Rising each one stalls scroll,
      // so those rise a line at a time. Titles and years stay per letter.
      return chars.length > 36 ? inners : chars;
    };

    const run = () => {
      if (cancelled) return;
      const nodes = [...root.querySelectorAll<HTMLElement>(SELECTOR)];
      ctx = gsap.context(() => {
        for (const el of nodes) {
          const chars = split(el);
          if (!chars.length) continue;
          // Already visible text should crossfade without replaying its entrance.
          if (languageChanged && el.getBoundingClientRect().top < window.innerHeight * 0.8) {
            gsap.set(chars, { yPercent: 0, opacity: 1 });
            continue;
          }
          gsap.fromTo(
            chars,
            { yPercent: 100, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.8,
              ease: "power4.out",
              stagger: { amount: 0.2 },
              scrollTrigger: { trigger: el, start: "top 80%" },
            },
          );
        }
      }, root);
      ScrollTrigger.refresh();
    };

    void document.fonts?.ready.then(run);

    const restore = () => {
      cancelled = true;
      ctx?.revert();
      for (const [el, nodes] of originals) {
        el.replaceChildren(...nodes);
        el.removeAttribute("role");
      }
      originals.clear();
    };
    window.addEventListener("nnk:before-locale-change", restore);
    return () => {
      window.removeEventListener("nnk:before-locale-change", restore);
      restore();
    };
  }, [locale]);

  return null;
}
