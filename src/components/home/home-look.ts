export type HomeLook = { x: number; y: number };
export const HOME_LOOK_EVENT = "nnk-home-look";

export function readHomeLook(frame: HTMLElement): HomeLook {
  return { x: Number(frame.dataset.lookX || 0), y: Number(frame.dataset.lookY || 0) };
}

// One damped viewpoint drives both the canvas and every projected wall asset.
export function attachHomeLook(frame: HTMLElement) {
  const media = matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)");
  let x = 0, y = 0, targetX = 0, targetY = 0, raf = 0, previous = 0;
  const paint = () => {
    frame.dataset.lookX = x.toFixed(5);
    frame.dataset.lookY = y.toFixed(5);
    frame.dispatchEvent(new Event(HOME_LOOK_EVENT));
  };
  const step = (time: number) => {
    raf = 0;
    const blend = 1 - Math.exp(-Math.min(time - (previous || time - 16), 50) / 140);
    previous = time;
    x += (targetX - x) * blend;
    y += (targetY - y) * blend;
    paint();
    if (Math.abs(targetX - x) + Math.abs(targetY - y) > .001) raf = requestAnimationFrame(step);
  };
  const start = () => { if (!raf) { previous = 0; raf = requestAnimationFrame(step); } };
  const move = (event: PointerEvent) => {
    if (!media.matches || event.pointerType !== "mouse" || document.documentElement.style.overflow === "hidden") return;
    const rect = frame.getBoundingClientRect();
    if (rect.bottom <= 0 || rect.top >= innerHeight) return;
    targetX = Math.max(-1, Math.min(1, (event.clientX - rect.left) / rect.width * 2 - 1));
    targetY = Math.max(-1, Math.min(1, (event.clientY - rect.top) / rect.height * 2 - 1));
    start();
  };
  const leave = () => { targetX = targetY = 0; start(); };
  const reset = () => { cancelAnimationFrame(raf); raf = 0; x = y = targetX = targetY = 0; paint(); };
  frame.addEventListener("pointermove", move);
  frame.addEventListener("pointerleave", leave);
  window.addEventListener("blur", leave);
  media.addEventListener("change", reset);
  return () => {
    reset();
    frame.removeEventListener("pointermove", move);
    frame.removeEventListener("pointerleave", leave);
    window.removeEventListener("blur", leave);
    media.removeEventListener("change", reset);
    delete frame.dataset.lookX;
    delete frame.dataset.lookY;
  };
}
