"use client";

import { useEffect, useRef } from "react";
import type { ServiceArtKind } from "./service-design";
import { createServiceParticleModel } from "./service-particle-model";
import styles from "./service-pages.module.css";

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

export function ServiceParticleArt({ kind }: { kind: ServiceArtKind }) {
  const artRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const art = artRef.current, canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!art || !canvas || !context) return;
    const { body, accents } = createServiceParticleModel(kind);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const opening = art.closest<HTMLElement>("[data-pye-opening]");
    const hero = opening?.querySelector<HTMLElement>("[data-pye-hero]") ?? art.closest("header");
    const interactionArea = opening ?? hero;
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    const labels = Array.from(hero?.querySelectorAll("[data-pye-hero-label]") ?? []);
    let clearances: { left: number; top: number; right: number; bottom: number }[] = [];
    let measureLabels = true;
    let frame = 0;
    let width = 0, height = 0;
    let start: number | undefined;
    let previous = 0;
    let pointerX = 0, pointerY = 0, targetX = 0, targetY = 0;
    let hover = 0, hoverTarget = 0;

    function draw(now: number) {
      frame = 0;
      if (!context || !art || !width || !height) return;
      if (art.dataset.running === undefined && !reduced.matches) return;
      const running = art.dataset.running === "true" && !document.hidden && !reduced.matches;
      if (measureLabels) {
        const bounds = art.getBoundingClientRect();
        clearances = labels.map(label => label.getBoundingClientRect())
          .filter(rect => rect.right > bounds.left && rect.left < bounds.right && rect.bottom > bounds.top && rect.top < bounds.bottom)
          .map(rect => ({ left: rect.left - bounds.left, right: rect.right - bounds.left,
            top: rect.top - bounds.top, bottom: rect.bottom - bounds.top }));
        measureLabels = false;
      }
      if (running) start ??= now;
      const catchup = 1 - Math.exp(-Math.min(now - (previous || now), 50) / 80);
      previous = now;
      hover = running ? hover + (hoverTarget - hover) * catchup : 0;
      pointerX += (targetX - pointerX) * catchup;
      pointerY += (targetY - pointerY) * catchup;
      const elapsed = start === undefined ? 0 : (now - start) / 1000;
      const progress = running ? clamp(elapsed / 1.45) : 1;
      const scale = Math.min(width / 3.13, height / 2.64);
      const yaw = -.21 + (running ? Math.sin(elapsed * .58) * .1 : 0);
      const cos = Math.cos(yaw), sin = Math.sin(yaw);
      const scan = 1.42 - (elapsed % 5.6) / 5.6 * 2.84;
      const stride = width < 400 ? 2 : 1;
      const hoverRadius = Math.min(width * .22, 115);

      context.clearRect(0, 0, width, height);
      for (let i = 0; i < body.seeds.length; i += stride) {
        const j = i * 3;
        const seed = body.seeds[i];
        const remaining = (1 - smooth((progress - seed * .2) / .8)) ** 2;
        const x = body.positions[j] + body.scatter[j] * remaining * .57;
        const y = body.positions[j + 1] + body.scatter[j + 1] * remaining * .57;
        const z = body.positions[j + 2] + body.scatter[j + 2] * remaining * .4;
        const depth = z * cos - x * sin;
        const perspective = 5.6 / (5.6 - depth);
        const ink = clamp((body.normals[j + 2] * cos - body.normals[j] * sin) * .78 + .2);
        const light = running && elapsed > 1.45 ? Math.max(0, 1 - Math.abs(y - scan) / .11) : 0;
        const size = (.73 + seed * .8 + ink * .35 + light * .37) * perspective;
        let px = width * .52 + (x * cos + z * sin) * scale * perspective;
        let py = height * .50 - y * scale * perspective;
        let proximity = 0;
        if (hover > .004) {
          const dx = px - pointerX, dy = py - pointerY;
          const distance = Math.hypot(dx, dy);
          proximity = (1 - clamp(distance / hoverRadius)) * hover;
          const push = proximity ** 2 * 58 / Math.max(1, distance);
          px += dx * push;
          py += dy * push;
        }
        let alpha = (.045 + ink * .86) * (1 - remaining * .59);
        for (const rect of clearances) {
          const dx = Math.max(rect.left - px, 0, px - rect.right);
          const dy = Math.max(rect.top - py, 0, py - rect.bottom);
          alpha *= .12 + .88 * smooth(Math.hypot(dx, dy) / 16);
        }
        context.globalAlpha = alpha;
        context.fillStyle = accents[i] || (light > .73 || proximity > .38) && ink > .52 ? "#c66453" :
          ink > .46 ? "#044ab3" : "#7198c6";
        context.fillRect(px, py, size, size);
      }
      context.globalAlpha = 1;
      art.dataset.particles = progress < 1 ? "assembling" : "ready";
      if (running) frame = requestAnimationFrame(draw);
    }

    function schedule() {
      if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
    }

    function resize() {
      if (!canvas || !context || !art) return;
      width = art.clientWidth;
      height = art.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      measureLabels = true;
      schedule();
    }

    const onScroll = () => {
      measureLabels = true;
      if (art.dataset.running === "true") schedule();
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!fine.matches || reduced.matches || event.pointerType === "touch") return;
      const bounds = art.getBoundingClientRect();
      targetX = event.clientX - bounds.left;
      targetY = event.clientY - bounds.top;
      hoverTarget = Number(targetX >= 0 && targetY >= 0 && targetX <= width && targetY <= height);
      if (hover < .02) { pointerX = targetX; pointerY = targetY; }
      schedule();
    };
    const onPointerLeave = () => { hoverTarget = 0; schedule(); };

    const layout = new ResizeObserver(resize);
    const visibility = new MutationObserver(schedule);
    layout.observe(art);
    labels.forEach(label => layout.observe(label));
    hero?.addEventListener("animationend", resize);
    interactionArea?.addEventListener("pointermove", onPointerMove, { passive: true });
    interactionArea?.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    visibility.observe(art, { attributes: true, attributeFilter: ["data-running"] });
    reduced.addEventListener("change", schedule);
    document.addEventListener("visibilitychange", schedule);
    resize();
    return () => {
      cancelAnimationFrame(frame);
      layout.disconnect();
      visibility.disconnect();
      hero?.removeEventListener("animationend", resize);
      interactionArea?.removeEventListener("pointermove", onPointerMove);
      interactionArea?.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("scroll", onScroll);
      reduced.removeEventListener("change", schedule);
      document.removeEventListener("visibilitychange", schedule);
      delete art.dataset.particles;
    };
  }, [kind]);

  return (
    <div ref={artRef} className={styles.technicalArt} data-org-art data-art-kind={kind} aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
