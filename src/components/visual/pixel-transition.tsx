"use client";

import { useEffect, useId, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "framer-motion";

gsap.registerPlugin(ScrollTrigger);

const COLS = 25;
const ROWS = 6;
const REVEAL_RATIO = 0.5;

type PixelTransitionProps = {
  from?: string;
  to?: string;
  accent?: string;
  seed?: number;
  className?: string;
} & ({ triggerId: string; targetId: string } | { triggerId?: never; targetId?: never });

function seededRandom(seed: number) {
  let t = seed % 2147483647;
  if (t <= 0) t += 2147483646;
  return () => {
    t = (t * 16807) % 2147483647;
    return (t - 1) / 2147483646;
  };
}

function shuffle<T>(arr: T[], rnd: () => number) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    const tmp = a[i]!;
    a[i] = a[j]!;
    a[j] = tmp;
  }
  return a;
}

function buildPattern(rnd: () => number) {
  const pattern: (number | null)[][] = [];
  for (let r = 0; r < ROWS; r++) {
    const row: (number | null)[] = [];
    for (let c = 0; c < COLS; c++) {
      let type: number | null = null;
      if (r >= ROWS - 2) {
        type = 1;
      } else {
        const appear = r === 0 ? 0.34 : r === 1 ? 0.5 : 0.7;
        if (rnd() < appear) {
          const p = rnd();
          type = p < 0.55 ? 1 : p < 0.82 ? 2 : 3;
        }
      }
      row.push(type);
    }
    pattern.push(row);
  }
  return pattern;
}

function clamp01(v: number) {
  return Math.min(1, Math.max(0, v));
}

function pxCount(progress: number, len: number) {
  if (!len) return 0;
  const p = clamp01(progress);
  if (p >= 0.997) return len;
  return Math.floor(p * len);
}

type PixelElement = HTMLDivElement & { __c?: string };

function createPixelRenderer(
  pixels: PixelElement[],
  active: PixelElement[],
  from: string,
  to: string,
  seed: number,
  onSolid: (solid: boolean) => void,
) {
  const revealOrder = shuffle(active, seededRandom(seed + 100));
  const fillOrder = shuffle(active, seededRandom(seed + 200));
  let wasSolid = false;
  let lastReveal = -1;
  let lastFill = -1;

  return (rawProgress: number) => {
    const progress = clamp01(rawProgress);
    const fillProgress = clamp01((progress - REVEAL_RATIO) / (1 - REVEAL_RATIO));
    const revealCount = pxCount(progress / REVEAL_RATIO, active.length);
    const fillCount = pxCount(fillProgress, active.length);
    const solid = fillProgress >= (wasSolid ? .985 : .997);
    onSolid(solid);
    if (revealCount === lastReveal && fillCount === lastFill && solid === wasSolid) return;
    lastReveal = revealCount;
    lastFill = fillCount;
    wasSolid = solid;

    const revealSet = new Set(revealOrder.slice(0, revealCount));
    const fillSet = new Set(fillOrder.slice(0, fillCount));
    for (const pixel of pixels) {
      const color = solid || (revealSet.has(pixel) && fillSet.has(pixel))
        ? to
        : revealSet.has(pixel) ? (pixel.dataset.base ?? from) : from;
      if (pixel.__c !== color) {
        pixel.style.backgroundColor = color;
        pixel.__c = color;
      }
    }
  };
}

function createSectionRenderer(pixels: PixelElement[], from: string, to: string, accent: string, seed: number) {
  const random = seededRandom(seed);
  const columns = Array.from({ length: COLS }, () => (random() - .5) * 1.45);
  const cells = pixels.map((pixel, index) => ({
    pixel,
    row: Math.floor(index / COLS),
    offset: columns[index % COLS] + (random() - .5) * 1.05,
    highlight: random() < .24,
  }));
  const mix = (start: string, end: string, amount: number) => {
    const percent = Math.round(amount * 100);
    if (percent <= 0) return start;
    if (percent >= 100) return end;
    return `color-mix(in srgb, ${end} ${percent}%, ${start})`;
  };

  return (progress: number) => {
    const front = 4.05 - progress * 2.2;
    const accentStrength = Math.sin(progress * Math.PI) * .82;

    // The two outer rows always join the surrounding sections, while each inner tile settles separately.
    for (const { pixel, row, offset, highlight } of cells) {
      const distance = row + offset - front;
      const blend = clamp01((distance + .37) / .74);
      const base = row === 0 ? from : row === ROWS - 1 ? to : mix(from, to, blend * blend * (3 - 2 * blend));
      const glow = row > 0 && row < ROWS - 1 && highlight ? accentStrength * clamp01(1 - Math.abs(distance) / .85) : 0;
      const color = mix(base, accent, glow);
      if (color === pixel.__c) continue;
      pixel.style.backgroundColor = color;
      pixel.__c = color;
    }
  };
}

/** Use the section transitions' two shuffled color passes to cover a stationary video. */
export function createPixelCover(grid: HTMLDivElement, seed = 100) {
  const from = "transparent";
  const to = "var(--blue)";
  const accent = "#6FE3FF";
  const pattern = buildPattern(seededRandom(seed));
  let lastWidth = 0;
  let lastHeight = 0;
  let render: ((progress: number) => void) | null = null;

  return {
    resize(width: number, height: number) {
      if (width === lastWidth && height === lastHeight) return;
      lastWidth = width;
      lastHeight = height;
      const size = Math.max(18, Math.ceil(width / COLS));
      const rows = Math.ceil(height / size);
      const pixels: PixelElement[] = [];
      const fragment = document.createDocumentFragment();
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < COLS; c++) {
          const type = pattern[r % ROWS]![c];
          const pixel: PixelElement = document.createElement("div");
          pixel.className = "pixel";
          pixel.dataset.base = type === 1 ? to : type === 3 ? accent : from;
          pixel.style.backgroundColor = from;
          pixels.push(pixel);
          fragment.appendChild(pixel);
        }
      }
      grid.replaceChildren(fragment);
      grid.style.gridTemplateColumns = `repeat(${COLS}, ${size}px)`;
      grid.style.gridTemplateRows = `repeat(${rows}, ${size}px)`;
      grid.style.width = `${size * COLS}px`;
      grid.style.marginLeft = `${Math.min(0, Math.round((width - size * COLS) / 2))}px`;
      render = createPixelRenderer(pixels, pixels, from, to, seed, (solid) => {
        grid.style.backgroundColor = solid ? to : from;
      });
    },
    render(progress: number) { render?.(progress); },
    destroy() {
      grid.replaceChildren();
      grid.removeAttribute("style");
    },
  };
}

export function PixelTransition({
  from = "#044AB3",
  to = "#EEF4FA",
  accent = "#6FE3FF",
  triggerId,
  targetId,
  seed = 100,
  className,
}: PixelTransitionProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const reactId = useId();
  const reduceMotion = useReducedMotion();
  const inline = triggerId === undefined;

  useEffect(() => {
    const wrap = wrapRef.current;
    const grid = gridRef.current;
    if (!wrap || !grid) return;

    wrap.style.setProperty("--px-from", from);
    wrap.style.setProperty("--px-solid", to);

    if (reduceMotion) {
      wrap.classList.add("is-solid");
      wrap.style.height = "0px";
      return;
    }

    const parent = wrap.parentElement;
    // Automatic bands follow the same section-to-section scroll range as the home page.
    const triggerEl = inline ? parent?.previousElementSibling : document.getElementById(triggerId);
    const targetEl = inline ? parent?.nextElementSibling : document.getElementById(targetId);
    if (!triggerEl || !targetEl) return;

    if (parent && getComputedStyle(parent).position === "static") {
      parent.style.position = "relative";
    }

    grid.innerHTML = "";
    wrap.classList.remove("is-solid");

    const pixels: PixelElement[] = Array.from({ length: ROWS * COLS }, () => {
      const pixel = document.createElement("div");
      pixel.className = "pixel";
      return pixel;
    });
    grid.replaceChildren(...pixels);

    const sizeGrid = () => {
      const containerWidth = Math.round(
        wrap.clientWidth || parent?.clientWidth || Math.max(document.documentElement.clientWidth, window.innerWidth || 0),
      );
      const draw = Math.max(18, Math.ceil(containerWidth / COLS));
      const gridW = draw * COLS;
      const gridH = draw * ROWS;
      const leftPad = Math.min(0, Math.round((containerWidth - gridW) / 2));
      // Extra blue rows above the dither so pixels don't eat the partners section
      const buffer = draw * 4;

      grid.style.gridTemplateColumns = `repeat(${COLS}, ${draw}px)`;
      grid.style.gridTemplateRows = `repeat(${ROWS}, ${draw}px)`;
      grid.style.width = `${gridW}px`;
      grid.style.height = `${gridH}px`;
      grid.style.marginLeft = `${leftPad}px`;
      grid.style.background = from;
      wrap.style.height = `${gridH}px`;

      if (parent?.classList.contains("transition-cubes")) {
        parent.style.height = `${gridH + buffer}px`;
        parent.style.setProperty("--px-spacer", from);
        parent.style.background = from;
      }
    };

    sizeGrid();

    const render = createSectionRenderer(pixels, from, to, accent, seed);
    const playhead = { progress: 0 };
    const tween = gsap.to(playhead, {
      progress: 1,
      ease: "none",
      onUpdate: () => render(playhead.progress),
      scrollTrigger: {
        id: `px-${reactId}`,
        trigger: triggerEl,
        endTrigger: targetEl,
        start: "bottom bottom",
        end: "top top",
        scrub: .42,
      },
    });
    tween.progress(tween.scrollTrigger?.progress ?? 0, true);
    render(playhead.progress);

    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    let lastViewportWidth = Math.max(document.documentElement.clientWidth, window.innerWidth || 0);

    const remeasure = () => {
      sizeGrid();
      ScrollTrigger.refresh();
    };

    const onResize = () => {
      const w = Math.max(document.documentElement.clientWidth, window.innerWidth || 0);
      if (Math.abs(w - lastViewportWidth) < 4) return;
      lastViewportWidth = w;
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(remeasure, 150);
    };

    window.addEventListener("resize", onResize, { passive: true });
    const refreshTimer = setTimeout(() => {
      remeasure();
    }, 300);

    return () => {
      window.removeEventListener("resize", onResize);
      if (resizeTimer) clearTimeout(resizeTimer);
      clearTimeout(refreshTimer);
      tween.scrollTrigger?.kill();
      tween.kill();
      grid.innerHTML = "";
    };
  }, [from, to, accent, triggerId, targetId, seed, reactId, reduceMotion, inline]);

  const transition = (
    <div
      ref={wrapRef}
      className={`pixel-transition${className ? ` ${className}` : ""}`}
      aria-hidden="true"
    >
      <div ref={gridRef} className="pixel-grid" />
    </div>
  );

  return inline ? (
    <div className="transition-cubes transition-cubes--section" style={{ "--px-from": from, "--px-solid": to } as CSSProperties} aria-hidden="true">
      {transition}
    </div>
  ) : transition;
}
