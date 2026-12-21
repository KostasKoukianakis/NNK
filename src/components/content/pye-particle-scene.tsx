"use client";

import { useEffect, useId, useRef } from "react";
import { createFinanceParticleBody } from "./finance-particle-model";
import { decodeParticleBody, type ParticleBody } from "./pye-particle-model";
import styles from "./pye-particle-scene.module.css";

type Anchor = { x: number; y: number; width: number; height: number };
type ProtectedArea = { left: number; right: number; top: number; bottom: number };
const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));
const smooth = (n: number) => { const t = clamp(n); return t * t * (3 - 2 * t); };

export function ParticleSilhouette() {
  const id = useId();
  return <svg className={styles.fallback} viewBox="0 0 480 560" fill="none" aria-hidden="true">
    <defs><pattern id={id} width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".85" fill="currentColor" /></pattern></defs>
    <path fill={`url(#${id})`} d="M240 35c-45 0-67 34-65 83 1 27 9 45 23 59l-2 38c-11 10-36 15-62 23-58 17-80 41-91 92l-15 178h424l-15-178c-11-51-33-75-91-92-26-8-51-13-62-23l-2-38c14-14 22-32 23-59 2-49-20-83-65-83Z" />
    <path d="M164 238c23 8 45 16 76 16s53-8 76-16M240 277v168" stroke="currentColor" strokeOpacity=".15" />
  </svg>;
}

export function FinanceParticleSilhouette() {
  return (
    <div className={`${styles.fallback} ${styles.calculator}`} aria-hidden="true">
      <div className={styles.calculatorDisplay} />
      <div className={styles.calculatorKeys}>
        {Array.from({ length: 16 }, (_, index) => <span key={index} />)}
      </div>
    </div>
  );
}

export function PyeParticleScene({ model = "human" }: { model?: "human" | "finance" }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const root = canvas?.closest<HTMLElement>(".pye-page");
    const context = canvas?.getContext("2d", { alpha: true });
    const stage = canvas?.closest<HTMLElement>("[data-pye-backdrop]");
    const opening = stage?.closest<HTMLElement>("[data-pye-opening]");
    const hero = opening?.querySelector<HTMLElement>("[data-pye-hero]");
    if (!canvas || !root || !stage || !opening || !hero) return;
    if (!context) { root.dataset.pyeSceneReady = "fallback"; return; }
    const finance = model === "finance";
    const anchor: Anchor = { x: 0, y: 0, width: 0, height: 0 };
    const heroCopy = Array.from(hero.querySelectorAll<HTMLElement>(finance
      ? "[data-pye-hero-copy], [data-pye-hero-label]" : "[data-pye-hero-copy]"));
    let protectedAreas: ProtectedArea[] = [];
    let regionTop = 0, regionBottom = 0;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    const abort = new AbortController();
    let body: ParticleBody | undefined;
    let displacement = new Float32Array(0);
    let width = 0, height = 0, dpr = 1, frame = 0;
    let dirty = true, active = false;
    let introducedHero = false;
    let activatedAt = 0, lastTime = 0, elapsed = 0;
    let yaw = -.32, pitch = .025, targetYaw = yaw, targetPitch = pitch;
    let pointerX = -1000, pointerY = -1000;
    let scan = .35;

    const measure = () => {
      const mobile = width < 768;
      const region = stage.getBoundingClientRect();
      const openingBounds = opening.getBoundingClientRect();
      regionTop = Math.max(region.top, openingBounds.top);
      regionBottom = Math.min(region.bottom, openingBounds.bottom);
      // The camera stays in place as the opening's text passes through the room.
      Object.assign(anchor, {
        x: width * (mobile ? (finance ? .71 : .79) : .76),
        y: height * (finance ? (mobile ? .40 : .49) : (mobile ? .45 : .61)),
        width: width * (mobile ? 1.9 : 1.5),
        height: height * (finance ? (mobile ? .8 : 1) : (mobile ? .9 : 1.2)),
      });
      protectedAreas = heroCopy.map(element => element.getBoundingClientRect())
        .filter(rect => rect.width > 0 && rect.height > 0 && rect.bottom > region.top && rect.top < region.bottom)
        .map(rect => ({ left: rect.left - region.left, right: rect.right - region.left,
          top: rect.top - region.top, bottom: rect.bottom - region.top }));
      dirty = false;
    };
    const project = (x: number, y: number, z: number, scale: number, cx: number, cy: number, rotation: number) => {
      const cosY = Math.cos(rotation), sinY = Math.sin(rotation);
      const cosX = Math.cos(pitch), sinX = Math.sin(pitch);
      const rx = x * cosY + z * sinY;
      const rz = z * cosY - x * sinY;
      const ry = (y - .34) * cosX - rz * sinX;
      const depth = rz * cosX + (y - .34) * sinX;
      const perspective = 5.5 / (5.5 - depth);
      return [cx + rx * scale * perspective, cy - ry * scale * perspective, depth, perspective];
    };

    const draw = (now: number) => {
      frame = 0;
      if (!body) return;
      const dt = Math.min(.04, (now - (lastTime || now)) / 1000);
      lastTime = now;
      if (dirty) measure();
      context.clearRect(0, 0, width, height);
      const onScreen = anchor.width > 0 && regionBottom > 0 && regionTop < window.innerHeight;
      if (!onScreen || document.hidden) { active = false; return; }
      if (!active) {
        active = true;
        activatedAt = introducedHero ? now - 1800 : now;
        introducedHero = true;
        displacement.fill(0);
      }
      if (!reduced.matches) elapsed += dt;
      const entering = reduced.matches ? 1 : clamp((now - activatedAt) / 1800);
      const intro = smooth(entering);
      const scale = Math.min(anchor.width / 3.5, anchor.height / 3.1) * (.84 + intro * .16);
      const cx = anchor.x, cy = anchor.y + (1 - intro) * 24;
      root.dataset.pyeIntro = entering < 1 ? "assembling" : "complete";
      const visible = smooth((window.innerHeight - regionTop) / 160) * smooth(regionBottom / 180);
      const targetScan = reduced.matches ? .45 : .12 + (Math.sin(elapsed * .57 - 1.4) * .5 + .5) * .76;
      scan += (targetScan - scan) * (reduced.matches ? 1 : 1 - Math.exp(-dt * 4));
      const scanY = 1.6 - scan * 2.55;
      const slice = clamp((scanY + 1.16) / 3 * 47, 0, 47);
      const lowerSlice = Math.floor(slice), upperSlice = Math.min(47, lowerSlice + 1);
      const scanRadius = body.sliceRadii[lowerSlice] * (1 - (slice - lowerSlice)) + body.sliceRadii[upperSlice] * (slice - lowerSlice) + .12;
      const follow = reduced.matches ? 1 : 1 - Math.exp(-dt * 4.5);
      yaw += ((reduced.matches ? -.32 : targetYaw) - yaw) * follow;
      pitch += ((reduced.matches ? .025 : targetPitch) - pitch) * follow;
      const rotation = yaw - (1 - intro) * .22;
      const sinY = Math.sin(rotation), cosY = Math.cos(rotation), sinX = Math.sin(pitch), cosX = Math.cos(pitch);

      context.save();
      context.beginPath();
      context.rect(cx - anchor.width / 2 - 20, cy - anchor.height / 2 - 16, anchor.width + 40, anchor.height + 32);
      context.clip();
      // The scan plane and surface points share the same camera projection.
      context.globalAlpha = visible * smooth(entering * 2);
      const plane = (radius: number, alpha: number) => {
        context.beginPath();
        for (let i = 0; i <= 80; i++) {
          const a = i / 80 * Math.PI * 2;
          const p = project(Math.cos(a) * radius, scanY, Math.sin(a) * (finance ? .29 : .48), scale, cx, cy, rotation);
          if (i === 0) context.moveTo(p[0], p[1]); else context.lineTo(p[0], p[1]);
        }
        context.strokeStyle = `rgba(4,74,179,${alpha})`;
        context.lineWidth = .7;
        context.stroke();
      };
      plane(scanRadius, .21);

      const stride = width < 768 ? 2 : 1;
      for (let i = 0; i < body.seeds.length; i += stride) {
        const j = i * 3, seed = body.seeds[i];
        const arrival = reduced.matches ? 1 : smooth((entering - seed * .23) / .77);
        const spread = (1 - arrival) ** 2;
        const breathing = reduced.matches ? 0 : Math.sin(elapsed * .85 + seed * 4) * .004;
        const x = body.positions[j] + body.scatter[j] * spread;
        const y = body.positions[j + 1] + body.scatter[j + 1] * spread + breathing;
        const z = body.positions[j + 2] + body.scatter[j + 2] * spread;
        const rx = x * cosY + z * sinY, rz = z * cosY - x * sinY;
        const ry = (y - .34) * cosX - rz * sinX;
        const depth = rz * cosX + (y - .34) * sinX;
        const perspective = 5.5 / (5.5 - depth);
        let px = cx + rx * scale * perspective, py = cy - ry * scale * perspective;
        const normalZ = (body.normals[j + 2] * cosY - body.normals[j] * sinY) * cosX + body.normals[j + 1] * sinX;
        const front = clamp(normalZ * .8 + .15);
        const fadeBottom = finance ? 1 : smooth((y + 1.15) / .55);
        const lit = Math.exp(-(((y - scanY) / .07) ** 2)) * arrival;
        let alpha = (.025 + front * .95) * fadeBottom * visible * (.22 + arrival * .78);
        // A soft clearance around the copy also protects it during assembly.
        for (const area of protectedAreas) {
          const dx = Math.max(area.left - px, 0, px - area.right);
          const dy = Math.max(area.top - py, 0, py - area.bottom);
          alpha *= .16 + .84 * smooth(Math.hypot(dx, dy) / 60);
        }
        if (alpha < .012) continue;
        if (!reduced.matches && fine.matches) {
          const dx = px - pointerX, dy = py - pointerY, distance = Math.hypot(dx, dy);
          const push = (1 - clamp(distance / 74)) ** 2 * 16;
          const k = i * 2, spring = 1 - Math.exp(-dt * 10);
          displacement[k] += ((distance ? dx / distance * push : 0) - displacement[k]) * spring;
          displacement[k + 1] += ((distance ? dy / distance * push : 0) - displacement[k + 1]) * spring;
          px += displacement[k]; py += displacement[k + 1];
        }
        const size = (.75 + seed * .5 + front * .4 + lit * .4) * perspective * (width < 768 ? .85 : 1);
        context.globalAlpha = alpha;
        context.fillStyle = lit > .42 && front > .2 ? "#c66453" : front > .46 ? "#044ab3" : "#729aca";
        context.fillRect(px, py, size, size);
      }
      context.globalAlpha = 1;
      context.restore();
      root.dataset.pyeSceneReady = "true";
      if (!reduced.matches) frame = requestAnimationFrame(draw);
    };
    const requestDraw = () => { if (!frame && !document.hidden) frame = requestAnimationFrame(draw); };
    const scroll = () => { dirty = true; requestDraw(); };
    const resize = () => {
      width = stage.clientWidth; height = stage.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      dirty = true; requestDraw();
    };
    const pointer = (event: PointerEvent) => {
      if (reduced.matches || !fine.matches) return;
      const bounds = stage.getBoundingClientRect();
      pointerX = event.clientX - bounds.left; pointerY = event.clientY - bounds.top;
      targetYaw = -.32 + clamp(pointerX / width - .5, -.5, .5) * .36;
      targetPitch = .025 + clamp(pointerY / height - .5, -.5, .5) * .12;
      requestDraw();
    };
    const leave = () => { pointerX = pointerY = -1000; targetYaw = -.32; targetPitch = .025; };
    const visibility = () => {
      if (document.hidden) { cancelAnimationFrame(frame); frame = 0; lastTime = 0; }
      else { dirty = true; requestDraw(); }
    };
    const preference = () => {
      cancelAnimationFrame(frame); frame = 0; displacement.fill(0); requestDraw();
    };
    const observer = new ResizeObserver(() => {
      if (stage.clientWidth !== width || stage.clientHeight !== height) resize();
      else scroll();
    });
    observer.observe(root);
    observer.observe(stage);
    heroCopy.forEach(element => observer.observe(element));
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", resize);
    root.addEventListener("pointermove", pointer, { passive: true });
    root.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", visibility);
    reduced.addEventListener("change", preference);
    resize();
    const loadBody = finance ? Promise.resolve().then(createFinanceParticleBody) :
      fetch("/media/pye/human-scan.bin", { signal: abort.signal })
        .then(response => { if (!response.ok) throw new Error("PYE point cloud unavailable"); return response.arrayBuffer(); })
        .then(decodeParticleBody);
    loadBody
      .then(loadedBody => {
        if (abort.signal.aborted) return;
        body = loadedBody;
        displacement = new Float32Array(body.seeds.length * 2);
        requestDraw();
      })
      .catch(() => { if (!abort.signal.aborted) root.dataset.pyeSceneReady = "fallback"; });
    return () => {
      abort.abort();
      cancelAnimationFrame(frame); observer.disconnect();
      window.removeEventListener("scroll", scroll); window.removeEventListener("resize", resize);
      root.removeEventListener("pointermove", pointer); root.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", visibility); reduced.removeEventListener("change", preference);
      delete root.dataset.pyeSceneReady; delete root.dataset.pyeIntro;
    };
  }, [model]);
  return <div className={styles.layer} aria-hidden="true"><canvas ref={canvasRef} className={styles.canvas} /></div>;
}
