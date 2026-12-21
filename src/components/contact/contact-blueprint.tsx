"use client";

import { useCallback, useEffect, useRef } from "react";
import { AnatomicalHeart } from "@/components/visual/anatomical-heart";
import { ecgRun } from "@/lib/circuit-ecg-path";
import styles from "./contact-blueprint.module.css";

export function ContactBlueprint() {
  const rootRef = useRef<HTMLDivElement>(null);
  const heartRef = useRef<HTMLDivElement>(null);
  const animateRef = useRef<(phase: number) => void>(() => {});

  useEffect(() => {
    const root = rootRef.current;
    const heart = heartRef.current;
    if (!root || !heart) return;
    const base = Array.from(root.querySelectorAll<SVGPathElement>("[data-trace]"));
    const pulses = Array.from(root.querySelectorAll<SVGPathElement>("[data-pulse]"));
    let paths: { path: SVGPathElement; length: number; segment: number }[] = [];
    const layout = () => {
      const width = root.clientWidth;
      const height = root.clientHeight;
      const frame = heart.getBoundingClientRect();
      const bounds = root.getBoundingClientRect();
      const scale = Math.min(frame.height * .95 / 860, frame.width * .85 / 540);
      // Connect to the lower left edge of the same anatomical drawing on the canvas.
      const startX = frame.left - bounds.left + frame.width * .5 - 185 * scale;
      const startY = frame.top - bounds.top + frame.height * .5 + 150 * scale;
      base.forEach((path, index) => {
        const offset = index * 12;
        const elbow = width * .45 - offset;
        const lane = width * .37 - offset;
        const middle = Math.max(startY + 180, height * .52) + offset;
        const lower = Math.max(middle + 100, height * .77) + offset;
        const endX = width * .035;
        let d = `M${startX + offset} ${startY + offset} H${elbow + 18} Q${elbow} ${startY + offset} ${elbow} ${startY + offset + 18}`;
        d += ` V${middle - 18} Q${elbow} ${middle} ${elbow - 18} ${middle}`;
        d += ecgRun(elbow - 18, lane + 18, middle, 13, 160);
        d += ` Q${lane} ${middle} ${lane} ${middle + 18} V${lower - 18} Q${lane} ${lower} ${lane - 18} ${lower}`;
        d += ecgRun(lane - 18, endX, lower, 22, 190);
        path.setAttribute("d", d);
        pulses[index].setAttribute("d", d);
      });
      paths = pulses.map(path => {
        const length = path.getTotalLength();
        const segment = Math.max(44, length * .055);
        path.style.strokeDasharray = `${segment} ${length + segment}`;
        return { path, length, segment };
      });
    };
    animateRef.current = phase => {
      // Let the radial wave reach the heart's edge before entering the outgoing traces.
      const travel = (phase - .46) / .54;
      for (const { path, length, segment } of paths) {
        path.style.opacity = travel < 0 ? "0" : String(Math.sin(travel * Math.PI) * .85);
        path.style.strokeDashoffset = String(segment - Math.max(0, travel) * (length + segment * 2));
      }
    };
    const observer = new ResizeObserver(layout);
    observer.observe(root);
    observer.observe(heart);
    layout();
    return () => { observer.disconnect(); animateRef.current = () => {}; };
  }, []);

  const pulse = useCallback((phase: number) => {
    animateRef.current(phase);
  }, []);

  return (
    <div ref={rootRef} className={styles.blueprint} aria-hidden="true">
      <div ref={heartRef} className={styles.heartFrame}>
        <div className={styles.grid} />
        <AnatomicalHeart tone="blueprint" className={styles.heart} onPulseFrame={pulse} />
        <span className={styles.registration} />
      </div>
      <svg className={styles.traces} fill="none">
        {[0, 1].map(index => <path key={`trace-${index}`} data-trace className={styles.trace} vectorEffect="non-scaling-stroke" />)}
        {[0, 1].map(index => <path key={`pulse-${index}`} data-pulse className={styles.pulse} vectorEffect="non-scaling-stroke" />)}
      </svg>
    </div>
  );
}
