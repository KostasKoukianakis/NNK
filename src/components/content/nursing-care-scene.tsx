"use client";

import { LocalizedImage as Image } from "@/components/i18n/localized";
import { useEffect, useRef } from "react";
import styles from "./nursing.module.css";

const SHEET = "/media/nursing/kindred-hands-sheet.webp";
const CROPS = [[0, .06, .47, .4], [.53, .06, .47, .4], [0, .55, .47, .4], [.53, .55, .47, .4]];
const LEVELS = [.26, .52, .78, 1];
const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const smooth = (start: number, end: number, value: number) => {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
};
const hash = (a: number, b: number) => {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return n - Math.floor(n);
};
const mixAt = (t: number, on: number, off: number) => smooth(on, on + 1.6, t) * (1 - smooth(off, off + 1.6, t));

export function NursingCareScene() {
  const holderRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const holder = holderRef.current;
    const canvas = canvasRef.current;
    const opening = holder?.closest<HTMLElement>("[data-pye-opening]");
    if (!holder || !canvas || !opening) return;
    const ctx = canvas.getContext("2d");
    const fieldA = document.createElement("canvas");
    const fieldB = document.createElement("canvas");
    const aCtx = fieldA.getContext("2d", { willReadFrequently: true });
    const bCtx = fieldB.getContext("2d", { willReadFrequently: true });
    if (!ctx || !aCtx || !bCtx) { holder.dataset.motion = "fallback"; return; }

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    const source = new window.Image();
    const tiles: HTMLCanvasElement[] = [];
    let disposed = false, visible = false, loaded = false;
    let width = 0, height = 0, cols = 0, rows = 0, step = 0, rowStep = 0;
    let seeds = new Float32Array(0);
    let levels = new Uint8Array(0);
    let frame = 0, previous = 0, lastDraw = 0, elapsed = 0;
    let pointerX = 0, pointerY = 0, targetX = 0, targetY = 0;

    const draw = () => {
      if (!loaded || !width || !height) return;
      const isStatic = reduced.matches;
      const t = isStatic ? 0 : elapsed % 20;
      const intro = isStatic ? 1 : clamp(elapsed / 1.8);
      const angle = 2 * Math.PI * t / 20;
      const handWidth = width * (width < 600 ? .66 : .53);
      const handHeight = handWidth * tiles[0].height / tiles[0].width;
      const cy = height * .52;

      // Each field pixel is one dot; the photo preserves the actual finger anatomy.
      const paintField = (field: CanvasRenderingContext2D, offset: number) => {
        field.setTransform(1, 0, 0, 1, 0, 0);
        field.fillStyle = "#fff";
        field.fillRect(0, 0, cols, rows);
        for (let side = 0; side < 2; side++) {
          const left = side === 0;
          const phase = left ? 0 : Math.PI;
          const reach = isStatic ? 0 : (.035 * Math.sin(angle + phase) + .012 * Math.sin(2 * angle + 1.3 + phase)) * width;
          const scale = isStatic ? 1 : 1 + .07 * Math.sin(angle + .9 + phase);
          const roll = isStatic ? 0 : (left ? 1 : -1) * .045 * Math.sin(angle + 2.1 + phase);
          const pivot = left ? 0 : width;
          const x = left ? reach - width * .045 : width - handWidth + width * .045 - reach;
          field.save();
          field.scale(cols / width, rows / height);
          field.translate(pivot + (isStatic ? 0 : pointerX), cy + (isStatic ? 0 : pointerY));
          field.rotate(roll);
          field.scale(scale, scale);
          field.translate(-pivot, -cy);
          field.drawImage(tiles[offset + side], x, cy - handHeight / 2, handWidth, handHeight);
          field.restore();
        }
      };
      paintField(aCtx, 0);
      paintField(bCtx, 2);
      const dataA = aCtx.getImageData(0, 0, cols, rows).data;
      const dataB = bCtx.getImageData(0, 0, cols, rows).data;
      const leftMix = isStatic ? 0 : mixAt(t, 6.2, 14.6);
      const rightMix = isStatic ? 0 : mixAt(t, 2.4, 10.4);
      const tick = Math.floor(t * 7);

      for (let j = 0; j < rows; j++) {
        const shift = !isStatic && hash(j, tick) > .965 ? Math.round((hash(tick, j) - .5) * 8) : 0;
        for (let i = 0; i < cols; i++) {
          const index = j * cols + i;
          const seed = seeds[index];
          const mix = i < cols / 2 ? leftMix : rightMix;
          const sample = (j * cols + clamp(i - shift, 0, cols - 1)) * 4;
          const lum = (seed < mix ? dataB[sample] : dataA[sample]) / 255;
          let value = clamp((1 - lum - .16) / .42);
          if (!isStatic) value *= .86 + .14 * Math.sin(t * 3.2 + seed * 40);
          value *= smooth(.025, .075, Math.abs((i + .5) / cols - .5));
          if (mix > .001 && mix < .999 && Math.abs(seed - mix) < .12) {
            value *= Math.abs(seed - mix) / .12;
            if (hash(i + tick, j) <= .4) value *= .3;
          }
          if (intro < 1) value *= smooth(seed * .38, .8 + seed * .2, intro);
          let level = 0;
          for (let k = 0; k < LEVELS.length; k++) if (value >= LEVELS[k] - .13) level = k + 1;
          levels[index] = level;
        }
      }

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "#044ab3";
      // Four paths keep the canvas inexpensive even on high-DPR phones.
      for (let level = 1; level <= LEVELS.length; level++) {
        const radius = step * .46 * (level === 1 ? .38 : LEVELS[level - 1]);
        ctx.beginPath();
        for (let j = 0; j < rows; j++) {
          for (let i = 0; i < cols; i++) {
            const index = j * cols + i;
            if (levels[index] !== level) continue;
            const arrival = intro < 1 ? smooth(seeds[index] * .38, .8 + seeds[index] * .2, intro) : 1;
            const scatter = 1 - arrival;
            const x = (i + .5) * step + (i < cols / 2 ? -1 : 1) * scatter * width * (.18 + seeds[index] * .22);
            const y = (j + .5) * rowStep + scatter * (seeds[index] - .5) * height * .65;
            ctx.moveTo(x + radius, y);
            ctx.arc(x, y, radius, 0, 2 * Math.PI);
          }
        }
        ctx.fill();
      }
      holder.dataset.ready = "true";
      holder.dataset.intro = intro < 1 ? "assembling" : "complete";
    };

    const tick = (now: number) => {
      const dt = previous ? Math.min((now - previous) / 1000, .1) : 0;
      previous = now;
      elapsed += dt;
      const ease = 1 - Math.exp(-dt * 4.5);
      pointerX += (targetX - pointerX) * ease;
      pointerY += (targetY - pointerY) * ease;
      if (now - lastDraw >= 1000 / (width < 600 ? 24 : 30)) {
        draw();
        lastDraw = now;
      }
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      frame = 0; previous = 0; lastDraw = 0;
      holder.dataset.motion = reduced.matches ? "static" : visible && !document.hidden ? "running" : "paused";
      if (!loaded) return;
      if (reduced.matches) draw();
      else if (visible && !document.hidden) frame = requestAnimationFrame(tick);
    };
    const measure = () => {
      const bounds = holder.getBoundingClientRect();
      width = bounds.width; height = bounds.height;
      if (!width || !height) return;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      step = width < 600 ? 2.6 : Math.max(5, width / 205);
      rowStep = step * 2.05;
      cols = Math.ceil(width / step); rows = Math.ceil(height / rowStep);
      fieldA.width = fieldB.width = cols;
      fieldA.height = fieldB.height = rows;
      seeds = new Float32Array(cols * rows);
      levels = new Uint8Array(cols * rows);
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        seeds[j * cols + i] = .55 * hash(i, j) + .45 * hash(j * 3.1, 7.7);
      }
      draw();
    };

    source.crossOrigin = "anonymous";
    source.onload = () => {
      if (disposed) return;
      for (const [x, y, w, h] of CROPS) {
        const tile = document.createElement("canvas");
        tile.width = 420;
        tile.height = Math.round(420 * h * source.naturalHeight / (w * source.naturalWidth));
        const tileCtx = tile.getContext("2d");
        if (!tileCtx) return;
        tileCtx.imageSmoothingQuality = "high";
        tileCtx.drawImage(source, x * source.naturalWidth, y * source.naturalHeight, w * source.naturalWidth, h * source.naturalHeight, 0, 0, tile.width, tile.height);
        tiles.push(tile);
      }
      loaded = true;
      measure(); sync();
    };
    source.onerror = () => { if (!disposed) holder.dataset.motion = "fallback"; };
    source.src = SHEET;

    const resize = new ResizeObserver(measure);
    const intersection = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; sync(); });
    resize.observe(holder); intersection.observe(holder);
    const move = (event: PointerEvent) => {
      if (reduced.matches || !fine.matches || !width || !height) return;
      const bounds = holder.getBoundingClientRect();
      targetX = (clamp((event.clientX - bounds.left) / width) - .5) * 10;
      targetY = (clamp((event.clientY - bounds.top) / height) - .5) * 6;
    };
    const leave = () => { targetX = 0; targetY = 0; };
    opening.addEventListener("pointermove", move, { passive: true });
    opening.addEventListener("pointerleave", leave);
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      source.onload = source.onerror = null;
      resize.disconnect(); intersection.disconnect();
      opening.removeEventListener("pointermove", move);
      opening.removeEventListener("pointerleave", leave);
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <div ref={holderRef} className={styles.careScene} aria-hidden="true">
      <Image src="/media/nursing/kindred-hands-blueprint.webp" alt="" fill sizes="100vw" priority />
      <canvas ref={canvasRef} />
    </div>
  );
}
