"use client";

import { useCallback, useLayoutEffect, useRef, type RefObject } from "react";

type Controls = { prepare: () => Promise<void>; restore: () => void };

export function useReceptionLook(roomRef: RefObject<HTMLDivElement | null>, sceneRef: RefObject<HTMLElement | null>) {
  const controls = useRef<Controls>({ prepare: () => Promise.resolve(), restore: () => {} });

  useLayoutEffect(() => {
    const room = roomRef.current, scene = sceneRef.current;
    if (!room || !scene) return;
    const experience = room.closest<HTMLElement>("[data-room-experience]");
    const turning = () => experience?.dataset.cameraActive === "true";
    const media = window.matchMedia("(min-width: 801px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let frame = 0, previous = 0;
    let x = 0, y = 0, depth = media.matches ? 1 : 0;
    let targetX = 0, targetY = 0, targetDepth = depth;
    let arrival: { start: number; x: number; y: number; depth: number; resolve: () => void } | null = null;
    const pause = (paused: boolean) => { room.dataset.lookPaused = String(paused); };
    const paint = () => {
      room.style.setProperty("--look-x", `${x.toFixed(3)}px`);
      room.style.setProperty("--look-y", `${y.toFixed(3)}px`);
      room.style.setProperty("--look-yaw", `${(-x * .2857).toFixed(4)}deg`);
      room.style.setProperty("--look-pitch", `${(y * .2857).toFixed(4)}deg`);
      room.style.setProperty("--look-depth", depth.toFixed(5));
    };
    const step = (time: number) => {
      frame = 0;
      if (arrival) {
        const progress = Math.min(1, (time - arrival.start) / 240);
        const remaining = (1 - progress) ** 3;
        x = arrival.x * remaining;
        y = arrival.y * remaining;
        depth = arrival.depth * remaining;
        paint();
        if (progress === 1) {
          // Remove all perspective containing blocks before measuring the zoom's fixed dialog.
          pause(true);
          const resolve = arrival.resolve;
          arrival = null;
          resolve();
          return;
        }
      } else {
        if (!media.matches || room.hasAttribute("data-form-active")) return;
        const blend = 1 - Math.exp(-Math.min(time - (previous || time - 16), 50) / 110);
        previous = time;
        x += (targetX - x) * blend;
        y += (targetY - y) * blend;
        depth += (targetDepth - depth) * blend;
        const moving = Math.abs(targetX - x) + Math.abs(targetY - y) + Math.abs(targetDepth - depth) > .002;
        if (!moving) { x = targetX; y = targetY; depth = targetDepth; }
        paint();
        if (!moving) { if (turning()) pause(true); return; }
      }
      frame = requestAnimationFrame(step);
    };
    const start = () => {
      if (!frame) { previous = 0; frame = requestAnimationFrame(step); }
    };
    const move = (event: PointerEvent) => {
      if (!media.matches || turning() || event.pointerType !== "mouse" || arrival || room.hasAttribute("data-form-active")) return;
      const bounds = scene.getBoundingClientRect();
      targetX = (.5 - Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width))) * 34;
      targetY = (.5 - Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height))) * 34;
      start();
    };
    const leave = () => { targetX = targetY = 0; start(); };
    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      x = y = targetX = targetY = 0;
      depth = targetDepth = media.matches && !turning() && !room.hasAttribute("data-form-active") ? 1 : 0;
      paint();
      pause(depth === 0);
      const resolve = arrival?.resolve;
      arrival = null;
      resolve?.();
    };
    controls.current = {
      prepare: () => {
        if (!media.matches) { pause(true); return Promise.resolve(); }
        targetX = targetY = targetDepth = 0;
        return new Promise<void>(resolve => {
          arrival = { start: performance.now(), x, y, depth, resolve };
          start();
        });
      },
      restore: () => {
        if (!media.matches) return;
        targetX = targetY = 0;
        targetDepth = turning() ? 0 : 1;
        pause(false);
        start();
      },
    };
    const cameraChange = () => {
      if (room.hasAttribute("data-form-active")) return;
      targetX = targetY = 0;
      targetDepth = media.matches && !turning() ? 1 : 0;
      pause(!media.matches);
      start();
    };
    paint();
    pause(!media.matches);
    scene.addEventListener("pointermove", move);
    scene.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);
    media.addEventListener("change", reset);
    experience?.addEventListener("room-camera-change", cameraChange);
    return () => {
      reset();
      controls.current = { prepare: () => Promise.resolve(), restore: () => {} };
      scene.removeEventListener("pointermove", move);
      scene.removeEventListener("pointerleave", leave);
      window.removeEventListener("blur", leave);
      media.removeEventListener("change", reset);
      experience?.removeEventListener("room-camera-change", cameraChange);
    };
  }, [roomRef, sceneRef]);

  const prepareView = useCallback(() => controls.current.prepare(), []);
  const restoreView = useCallback(() => controls.current.restore(), []);
  return { prepareView, restoreView };
}
