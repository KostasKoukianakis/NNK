"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type OpStairsProps = {
  /** Matches OCI about `<Stairs columns={4} extra-gap />` */
  columns?: number;
  count?: number;
  extraGap?: boolean;
};

/**
 * OCI about Stairs — scrubbed scaleX reveal:
 * gsap.from(stairs, { scaleX:0, transformOrigin:"left",
 *   stagger:{each:.1, from:"end"}, scrollTrigger:{
 *     start:"bottom bottom", end:"bottom 30%", scrub:true }})
 */
export function OpStairs({ columns = 4, count = 3, extraGap = true }: OpStairsProps) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      wrap.querySelectorAll<HTMLElement>(".op-stair").forEach((el) => {
        el.style.transform = "scaleX(1)";
      });
      return;
    }

    const stairs = Array.from(wrap.querySelectorAll<HTMLElement>(".op-stair"));
    const ctx = gsap.context(() => {
      gsap.from(stairs, {
        scaleX: 0,
        transformOrigin: "left",
        ease: "none",
        stagger: { each: 0.1, from: "end", ease: "power2.inOut" },
        scrollTrigger: {
          trigger: wrap,
          start: "bottom bottom",
          end: "bottom 30%",
          scrub: true,
        },
      });
    }, wrap);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={wrapRef} className="op-stairs" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const a = i + 1;
        const frac = a / count;
        const gap = extraGap ? " + 0.9375rem" : "";
        return (
          <span
            key={a}
            className="op-stair"
            style={
              {
                "--op-stair-frac": String(frac),
                "--op-stair-cols-end": String(columns + 1),
                "--op-stair-width": `calc(${frac} * 100% + 0.9375rem${gap})`,
                "--op-stair-width-mobile": `calc(${frac} * 100% + 1.875rem)`,
              } as CSSProperties
            }
          />
        );
      })}
    </div>
  );
}
