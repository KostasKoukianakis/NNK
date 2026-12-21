"use client";

import { useEffect, type RefObject } from "react";

export function useMenuHeartMask(open: boolean, contentRef: RefObject<HTMLElement | null>, layerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const content = contentRef.current;
    const layer = layerRef.current;
    if (!open || !content || !layer) return;
    let frame = 0;
    let trackUntil = 0;
    let lastDraw = 0;
    let previousMask = "";
    let disposed = false;

    const draw = () => {
      const bounds = layer.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const rectangles: string[] = [];
      const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      while (walker.nextNode()) {
        const node = walker.currentNode;
        const parent = node.parentElement;
        if (!node.textContent?.trim() || !parent || parent.closest('[inert], [aria-hidden="true"]')) continue;
        range.selectNodeContents(node);
        for (const rect of range.getClientRects()) {
          let left = Math.max(rect.left, bounds.left);
          let top = Math.max(rect.top, bounds.top);
          let right = Math.min(rect.right, bounds.right);
          let bottom = Math.min(rect.bottom, bounds.bottom);
          // Text inside an animating accordion must only mask its visible portion.
          for (let ancestor: HTMLElement | null = parent; ancestor; ancestor = ancestor.parentElement) {
            const style = getComputedStyle(ancestor);
            if (style.visibility === "hidden") { right = left; break; }
            if (/(hidden|clip|auto|scroll)/.test(style.overflowY)) {
              const clip = ancestor.getBoundingClientRect();
              left = Math.max(left, clip.left);
              top = Math.max(top, clip.top);
              right = Math.min(right, clip.right);
              bottom = Math.min(bottom, clip.bottom);
            }
            if (ancestor === content) break;
          }
          if (right <= left || bottom <= top) continue;
          rectangles.push(`<rect x="${Math.round(left - bounds.left - 10)}" y="${Math.round(top - bounds.top - 8)}" width="${Math.round(right - left + 20)}" height="${Math.round(bottom - top + 16)}" rx="10"/>`);
        }
      }
      const shapes = rectangles.join("");
      const key = `${bounds.width},${bounds.height}:${shapes}`;
      if (key === previousMask) return;
      previousMask = key;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${bounds.width}" height="${bounds.height}"><defs><filter id="blur" filterUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><feGaussianBlur stdDeviation="12"/></filter><mask id="text" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><rect width="100%" height="100%" fill="white"/><g fill="black" filter="url(#blur)">${shapes}</g></mask></defs><rect width="100%" height="100%" fill="white" mask="url(#text)"/></svg>`;
      layer.style.maskImage = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
    };
    const tick = (now: number) => {
      if (now - lastDraw >= 32) { draw(); lastDraw = now; }
      frame = now < trackUntil ? requestAnimationFrame(tick) : 0;
    };
    const refresh = () => {
      trackUntil = performance.now() + 1100;
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const resize = new ResizeObserver(refresh);
    resize.observe(layer);
    for (const child of content.children) resize.observe(child);
    const changes = new MutationObserver(refresh);
    changes.observe(content, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["aria-expanded", "inert", "aria-hidden"] });
    content.addEventListener("scroll", refresh, { passive: true });
    refresh();
    document.fonts.ready.then(() => { if (!disposed) refresh(); });
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      changes.disconnect();
      content.removeEventListener("scroll", refresh);
      layer.style.maskImage = "";
    };
  }, [open, contentRef, layerRef]);
}
