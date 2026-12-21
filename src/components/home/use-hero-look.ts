"use client";

import { useEffect, type RefObject } from "react";

export function useHeroLook(root: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const background = root.current;
    const scene = background?.closest<HTMLElement>(".hero-fluid");
    if (!background || !scene) return;
    const preference = matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)");
    let x = 0, y = 0, targetX = 0, targetY = 0, frame = 0, previous = 0;
    const paint = () => {
      background.style.setProperty("--hero-look-x", `${(x * 15).toFixed(3)}px`);
      background.style.setProperty("--hero-look-y", `${(y * 10).toFixed(3)}px`);
      background.style.setProperty("--hero-look-yaw", `${(-x * 1.3).toFixed(4)}deg`);
      background.style.setProperty("--hero-look-pitch", `${(y * .85).toFixed(4)}deg`);
    };
    const step = (time: number) => {
      frame = 0;
      const blend = 1 - Math.exp(-Math.min(time - (previous || time - 16), 50) / 140);
      previous = time;
      x += (targetX - x) * blend;
      y += (targetY - y) * blend;
      paint();
      if (Math.abs(targetX - x) + Math.abs(targetY - y) > .001) frame = requestAnimationFrame(step);
    };
    const start = () => { if (!frame) { previous = 0; frame = requestAnimationFrame(step); } };
    const move = (event: PointerEvent) => {
      if (!preference.matches || event.pointerType !== "mouse") return;
      const rect = scene.getBoundingClientRect();
      if (document.documentElement.style.overflow === "hidden" || scene.closest<HTMLElement>("[data-opening-hero]")?.inert || event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
        if (targetX || targetY) leave();
        return;
      }
      targetX = Math.max(-1, Math.min(1, (event.clientX - rect.left) / rect.width * 2 - 1));
      targetY = Math.max(-1, Math.min(1, (event.clientY - rect.top) / rect.height * 2 - 1));
      start();
    };
    const leave = () => { targetX = targetY = 0; start(); };
    const reset = () => { cancelAnimationFrame(frame); frame = 0; x = y = targetX = targetY = 0; paint(); };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);
    preference.addEventListener("change", reset);
    return () => { reset(); window.removeEventListener("pointermove", move); document.removeEventListener("pointerleave", leave); window.removeEventListener("blur", leave); preference.removeEventListener("change", reset); };
  }, [root]);
}
