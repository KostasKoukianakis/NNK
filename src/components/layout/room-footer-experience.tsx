"use client";
import { CmsSections } from "@/components/cms/sections";
import { LocalizedLink as CmsLink } from "@/components/i18n/localized";


import { useLayoutEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Text as T } from "@/components/i18n/locale-provider";
import { isRoomExperiencePath } from "@/lib/room-experience";
import { refreshLenis } from "@/lib/scrollControl";
import { HospitalVideoFooter } from "./hospital-video-footer";
import { SiteFooter } from "./site-footer";
import styles from "./room-footer-experience.module.css";

const clamp = (value: number) => Math.max(0, Math.min(1, value));

function RoomFooterExperience({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const frontRef = useRef<HTMLDivElement>(null);
  const windowRef = useRef<HTMLElement>(null);
  const cueRef = useRef<HTMLAnchorElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const front = frontRef.current;
    const windowWall = windowRef.current;
    if (!root || !stage || !front || !windowWall) return;
    const media = matchMedia("(min-width: 801px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)");
    const header = document.querySelector<HTMLElement>("header.site-chrome");
    let frame = 0;
    let cameraActive = false;

    const paint = () => {
      frame = 0;
      const enhanced = media.matches;
      const modal = Boolean(front.querySelector("[data-form-active], dialog[open]"));
      root.dataset.modalActive = String(modal);
      root.dataset.enhanced = String(enhanced);
      const width = root.clientWidth;
      const headerHeight = header?.offsetHeight ?? 96;
      const room = front.querySelector<HTMLElement>("[data-contact-room]");
      const sceneHeight = room?.querySelector("section")?.offsetHeight ?? window.innerHeight - headerHeight;
      const pharmacy = room?.dataset.roomGeometry === "pharmacy";
      const horizon = headerHeight + sceneHeight * (pharmacy ? .37 : .42);
      const eyeDistance = width * .7;
      const wallDistance = width * .4;
      // Extrapolate each illustration's right-edge ceiling/floor back to the wall plane.
      const ceilingY = pharmacy ? .1 : .108;
      const floorY = pharmacy ? .73 : .788;
      const wallTop = headerHeight + sceneHeight * ceilingY;
      // Rotate about the viewer's eye, matching the vanishing point already drawn into the room.
      // The window continues the existing right wall, rather than hinging a second room onto a flat image.
      const geometry = {
        "--room-header-height": headerHeight,
        "--room-eye-distance": eyeDistance,
        "--room-horizon": horizon,
        "--room-wall-x": width * .9,
        "--room-wall-top": wallTop,
        "--room-wall-height": sceneHeight * (floorY - ceilingY),
        "--room-floor-y": headerHeight + sceneHeight * floorY,
        "--room-floor-left": width * (pharmacy ? .140625 : .15),
        "--room-floor-width": width * (pharmacy ? .759375 : .75),
        "--room-wall-width": eyeDistance * 1.6,
        "--room-wall-start": eyeDistance * .2,
        "--room-window-width": width * .88 * wallDistance / eyeDistance,
        "--room-window-height": window.innerHeight * .82 * wallDistance / eyeDistance,
        "--room-window-center": horizon + (window.innerHeight / 2 - horizon) * wallDistance / eyeDistance - wallTop,
      };
      for (const [name, value] of Object.entries(geometry)) root.style.setProperty(name, `${value}px`);
      root.style.setProperty("--room-wall-scale", String(wallDistance / eyeDistance));

      if (modal) return;
      const distance = -root.getBoundingClientRect().top;
      const progress = enhanced ? clamp((distance / window.innerHeight - .15) / 1.2) : 0;
      const eased = progress * progress * (3 - 2 * progress);
      const active = enhanced && progress > .0001;
      root.style.setProperty("--room-yaw", `${eased * 90}deg`);
      root.dataset.phase = !active ? "room" : progress < 1 ? "turn" : "window";

      front.inert = active;
      front.setAttribute("aria-hidden", String(active));
      windowWall.inert = enhanced && progress < .995;
      windowWall.setAttribute("aria-hidden", String(enhanced && progress < .995));
      if (cueRef.current) {
        cueRef.current.style.opacity = String(1 - clamp(progress * 5));
        cueRef.current.inert = active;
      }
      if (active !== cameraActive) {
        cameraActive = active;
        root.dataset.cameraActive = String(active);
        root.dispatchEvent(new Event("room-camera-change"));
        if (active) window.dispatchEvent(new Event("nnk-room-camera-start"));
      }
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };
    const resize = () => { paint(); refreshLenis(); };
    const observer = new ResizeObserver(schedule);
    observer.observe(root);
    if (header) observer.observe(header);
    const modalObserver = new MutationObserver(schedule);
    modalObserver.observe(front, { subtree: true, attributes: true, attributeFilter: ["data-form-active", "open"] });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", resize);
    media.addEventListener("change", resize);
    paint();
    refreshLenis();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      modalObserver.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resize);
      media.removeEventListener("change", resize);
      front.inert = false;
      windowWall.inert = false;
    };
  }, []);

  return <div ref={rootRef} className={styles.experience} data-room-experience data-enhanced="false" data-camera-active="false" data-phase="room">
    <div ref={stageRef} className={styles.stage}>
      <div className={styles.view}>
        <div className={styles.surround} aria-hidden="true">
          <div className={styles.ceiling} />
          <div className={styles.floor} />
        </div>
        <div className={styles.world}>
          <div ref={frontRef} className={styles.front}>
            <main id="main-content" className={styles.main}>{children}<CmsSections /></main>
          </div>
          <aside ref={windowRef} className={styles.rightWall} aria-label="Το παράθυρο του νοσοκομείου">
            <div className={styles.wallLines} aria-hidden="true" />
            <div className={styles.windowFrame}>
              <HospitalVideoFooter />
              <div className={styles.glassReflection} aria-hidden="true" />
            </div>
          </aside>
        </div>
      </div>
      <CmsLink ref={cueRef} className={styles.scrollCue} href="#footer-links"><span aria-hidden="true" /><T>Συνεχίστε προς το παράθυρο</T></CmsLink>
    </div>
    <div className={styles.runway} aria-hidden="true" />
    <div className={styles.footerLift}>
      <SiteFooter showFilm={false} />
    </div>
  </div>;
}

export function PublicContent({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (isRoomExperiencePath(pathname)) return <RoomFooterExperience key={pathname}>{children}</RoomFooterExperience>;
  return <>
    <main id="main-content" className="flex flex-1 flex-col">{children}<CmsSections /></main>
    <SiteFooter />
  </>;
}
