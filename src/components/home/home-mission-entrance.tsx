"use client";

import { LocalizedImage as Image } from "@/components/i18n/localized";
import { useEffect, useRef } from "react";
import { Text as T } from "@/components/i18n/locale-provider";
import { CtaLink } from "@/components/ui/button";
import { HomeOpeningScene, useMissionReady } from "./home-opening";
import { createMissionCorridor, getMissionCamera, getMissionOccludingEdge, getMissionWallTransform, getMissionWindowTransform, missionWorldUnit, placeMissionWallAsset, rotateMissionPoint, type MissionInterval } from "./mission-corridor";
import { getMissionJourney } from "./mission-journey";
import { getMissionBranchDetails } from "./mission-branch-details";
import { getHospitalEntryGeometry } from "./hospital-entry";
import { HomePartners } from "./home-partners";
import { MissionCorridorWindow } from "./mission-corridor-window";
import blueprintAssets from "../../../public/media/hospital/corridor-blueprint/assets.json";
import styles from "./home-mission-entrance.module.css";
import { HOME_LOOK_EVENT, readHomeLook } from "./home-look";

type MissionAsset = {
  file: keyof typeof blueprintAssets;
  side: -1 | 1;
  heightMeters: number;
  zOffsetMeters: number;
  footprintMeters: number;
  wallInsetMeters?: number;
  hideOnMobile?: boolean;
};

type MissionScene = {
  title: string;
  body: string;
  assets: MissionAsset[];
};

const SCENES: MissionScene[] = [
  {
    title: "Η φροντίδα ξεκινά από τον άνθρωπο.",
    body: "Παρέχουμε υπηρεσίες υγείας στους δικαιούχους που ορίζει το ισχύον ρυθμιστικό πλαίσιο.",
    assets: [
      { file: "01-welcoming-doctor", side: -1, heightMeters: 1.76, zOffsetMeters: 0, footprintMeters: .65 },
      { file: "09-iv-stand", side: -1, heightMeters: 1.85, zOffsetMeters: 3, footprintMeters: .55, wallInsetMeters: .42, hideOnMobile: true },
      { file: "12-sanitiser", side: 1, heightMeters: 1.2, zOffsetMeters: 1, footprintMeters: .4, hideOnMobile: true },
    ],
  },
  {
    title: "Η γνώση περνά από άνθρωπο σε άνθρωπο.",
    body: "Εκπαιδεύουμε το ιατρικό, νοσηλευτικό και λοιπό υγειονομικό προσωπικό, μεταδίδοντας γνώση και εμπειρία.",
    assets: [
      { file: "03-senior-clinician", side: -1, heightMeters: 1.8, zOffsetMeters: 0, footprintMeters: .65 },
      { file: "04-listening-clinician", side: 1, heightMeters: 1.73, zOffsetMeters: 0, footprintMeters: .65 },
      { file: "11-supply-trolley", side: 1, heightMeters: .9, zOffsetMeters: .8, footprintMeters: .6 },
    ],
  },
  {
    title: "Έτοιμοι, όταν χρειαστεί.",
    body: "Υλοποιούμε τα έργα που προβλέπει η επιχειρησιακή σχεδίαση, σε ειρήνη και σε κινητοποίηση.",
    assets: [
      { file: "05-emergency-clinician", side: 1, heightMeters: 1.78, zOffsetMeters: .3, footprintMeters: .65 },
      { file: "10-stretcher", side: -1, heightMeters: 1.05, zOffsetMeters: 0, footprintMeters: 2.05 },
      { file: "07-response-trolley", side: 1, heightMeters: 1.05, zOffsetMeters: 1.8, footprintMeters: .7, hideOnMobile: true },
    ],
  },
  {
    title: "Εξελισσόμαστε για να φροντίζουμε.",
    body: "Με επιστημονική έρευνα σχεδιάζουμε, οργανώνουμε και προετοιμάζουμε την υγειονομική υποστήριξη των Διοικήσεων, Υπηρεσιών και Μονάδων του ΠΝ στην Κρήτη, σε συνεργασία με τους λοιπούς Κλάδους των Ενόπλων Δυνάμεων.",
    assets: [
      { file: "06-research-clinician", side: 1, heightMeters: 1.75, zOffsetMeters: 0, footprintMeters: .65 },
      { file: "02-nurse-tablet", side: -1, heightMeters: 1.7, zOffsetMeters: .8, footprintMeters: .65 },
      { file: "08-ultrasound", side: -1, heightMeters: 1.35, zOffsetMeters: 1.8, footprintMeters: .7 },
    ],
  },
];

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => value * value * (3 - 2 * value);
const isPerson = (asset: MissionAsset) => Number(asset.file.slice(0, 2)) <= 6;

export function HomeMissionEntrance() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const ready = useMissionReady();

  useEffect(() => {
    const section = root.current;
    const journey = track.current;
    const frame = viewport.current;
    if (!section || !journey || !frame) return;
    const wall = section.querySelector<HTMLElement>("[data-mission-wall]")!;
    const wallPanels = section.querySelector<HTMLElement>("[data-mission-wall-panels]")!;
    const wallAnchor = section.querySelector<HTMLElement>("[data-mission-wall-anchor]")!;
    const corridorWindow = section.querySelector<HTMLElement>("[data-mission-window]")!;
    const branchDetails = section.querySelector<HTMLElement>("[data-mission-branch]")!;
    const branchNurse = branchDetails.querySelector<HTMLElement>("[data-branch-nurse]")!;
    const branchSign = branchDetails.querySelector<HTMLElement>("[data-branch-sign]")!;
    const corridor = createMissionCorridor(section.querySelector<HTMLCanvasElement>("[data-mission-corridor]")!);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = window.matchMedia("(max-width: 767px)");
    const scenes = Array.from(section.querySelectorAll<HTMLElement>("[data-mission-scene]")).map((element, index) => ({
      element,
      index,
      config: SCENES[index],
      world: element.querySelector<HTMLElement>("[data-mission-world]")!,
      copy: element.querySelector<HTMLElement>("[data-mission-copy]")!,
      layers: Array.from(element.querySelectorAll<HTMLElement>("[data-mission-layer]")),
      holograms: SCENES[index].assets.map(() => ({ started: null as number | null })),
    }));
    let raf = 0;

    const update = () => {
      raf = 0;
      const now = performance.now();
      let animating = false;
      const height = reduce.matches ? scenes[0].element.offsetHeight : frame.offsetHeight;
      const width = frame.clientWidth;
      const perspective = Math.max(700, Math.min(1250, width * .85));
      const elapsed = -journey.getBoundingClientRect().top;
      const timeline = getMissionJourney(width, height, elapsed, wallPanels.scrollWidth);
      const { introDistance, entranceDistance, progress } = timeline;
      if (reduce.matches) {
        journey.style.removeProperty("height");
        wallAnchor.style.top = `${wall.offsetTop}px`;
      } else {
        journey.style.height = `${timeline.totalHeight}px`;
        wallAnchor.style.top = `${timeline.wallStart}px`;
      }
      const inView = elapsed >= -height && elapsed <= timeline.totalHeight;
      const introTravel = reduce.matches ? 0 : clamp((elapsed - entranceDistance) / (introDistance - entranceDistance));
      frame.style.setProperty("--intro-opacity", String(1 - smooth(clamp((introTravel - .18) / .62))));
      frame.style.setProperty("--intro-scale", String(1 - introTravel * .24));
      const cameraTravel = reduce.matches ? 0 : timeline.cameraTravel;
      const bend = reduce.matches ? 0 : timeline.turn;
      const revealReady = reduce.matches || bend >= .94 ? "true" : "false";
      if (wall.dataset.revealReady !== revealReady) wall.dataset.revealReady = revealReady;
      const look = readHomeLook(frame);
      const camera = getMissionCamera(width, height, cameraTravel, bend, look);
      const wallProjection = getMissionWallTransform(width, height, camera);
      const windowProjection = getMissionWindowTransform(width, height, camera);
      const branchProjection = getMissionBranchDetails(width, height, camera);
      branchDetails.style.visibility = !reduce.matches && branchProjection.visible ? "visible" : "hidden";
      branchDetails.style.clipPath = branchProjection.clipPath;
      branchDetails.style.setProperty("--branch-unit", `${missionWorldUnit(height)}px`);
      for (const [element, projection] of [[branchNurse, branchProjection.nurse], [branchSign, branchProjection.sign]] as const) {
        element.style.width = `${projection.width}px`;
        element.style.height = `${projection.height}px`;
        element.style.transform = projection.transform;
        element.style.clipPath = projection.clipPath;
        element.style.display = projection.visible ? "block" : "none";
      }
      const occludingEdge = reduce.matches ? null : getMissionOccludingEdge(width, height, camera);
      const stationSpacing = (timeline.missionDistance - introDistance) / SCENES.length * .8;
      const occupied: Record<-1 | 1, MissionInterval[]> = { [-1]: [], [1]: [] };
      corridor.resize(width, height);
      if (!reduce.matches && inView) corridor.render(cameraTravel, bend, {
        z: getHospitalEntryGeometry(width, height).z,
        opacity: 1,
      }, look);
      corridorWindow.style.visibility = reduce.matches || windowProjection.inFront ? "visible" : "hidden";
      corridorWindow.inert = !reduce.matches && !windowProjection.inFront;
      corridorWindow.style.width = reduce.matches ? "" : `${windowProjection.width}px`;
      corridorWindow.style.height = reduce.matches ? "" : `${windowProjection.height}px`;
      corridorWindow.style.transform = reduce.matches ? "none" : windowProjection.transform;
      corridorWindow.style.clipPath = reduce.matches ? "none" : windowProjection.clipPath;
      wall.style.visibility = reduce.matches || wallProjection.inFront ? "visible" : "hidden";
      wall.inert = !reduce.matches && !wallProjection.inFront;
      wall.style.transform = reduce.matches ? "none" : wallProjection.transform;
      wall.style.clipPath = reduce.matches ? "none" : wallProjection.clipPath;
      wallPanels.style.transform = reduce.matches ? "none" : `translate3d(${-timeline.panX}px, 0, 0)`;
      wall.style.setProperty("--wall-progress", String(timeline.pan));
      for (const scene of scenes) {
        const phase = elapsed < introDistance && !reduce.matches ? -1 : progress * SCENES.length - scene.index;
        const entrance = smooth(clamp((phase - .015) / .12));
        const exit = 1 - smooth(clamp((phase - .7) / .23));
        const opacity = reduce.matches ? 1 : entrance * exit;
        scene.element.style.opacity = "1";
        scene.copy.style.opacity = String(opacity);
        scene.element.inert = !reduce.matches && opacity < .15;
        // Stations stay at fixed world coordinates and use the corridor's camera.
        const stationZ = perspective * .12 - height * 1.15 * .8 - scene.index * stationSpacing;
        const depth = perspective + stationZ + camera.retreat;
        const projectedCopyScale = perspective / Math.max(perspective * .85, depth);
        const copyScale = reduce.matches ? 1 : mobile.matches ? Math.max(.9, Math.min(1, projectedCopyScale)) : projectedCopyScale;
        scene.world.style.setProperty("--copy-scale", String(copyScale));
        scene.world.style.setProperty("--copy-x", `${width / 2 + camera.x * copyScale}px`);
        scene.world.style.setProperty("--copy-y", `${camera.horizon + ((mobile.matches ? -.17 * height : 0) + camera.y) * copyScale}px`);
        scene.layers.forEach((layer, index) => {
          const asset = scene.config.assets[index];
          const metadata = blueprintAssets[asset.file];
          // Use the extracted visible bounds to ground feet and wheels, excluding padding.
          const worldHeight = missionWorldUnit(height) * asset.heightMeters * metadata.height / (metadata.bounds[3] - metadata.bounds[1]);
          const imagePadding = worldHeight * (metadata.height - metadata.bounds[3]) / metadata.height;
          const worldWidth = worldHeight * metadata.width / metadata.height;
          const person = isPerson(asset);
          const visibleWidth = worldHeight * (metadata.bounds[2] - metadata.bounds[0]) / metadata.height;
          const placement = placeMissionWallAsset(width, height,
            stationZ + perspective * (mobile.matches ? .7 : .3) + missionWorldUnit(height) * asset.zOffsetMeters,
            asset.side, visibleWidth, missionWorldUnit(height) * asset.footprintMeters, occupied[asset.side]);
          const worldX = placement.x - asset.side * missionWorldUnit(height) * (asset.wallInsetMeters ?? 0);
          const worldTop = camera.floor - worldHeight + imagePadding;
          const assetDepth = perspective + placement.z + camera.retreat;
          const projected = rotateMissionPoint({ x: worldX + camera.x, y: worldTop + worldHeight / 2 + camera.y, z: placement.z + camera.z }, camera.yaw);
          const projection = reduce.matches ? Math.min(1, width * .4 / worldWidth, height * .5 / worldHeight) : camera.focal / Math.max(80, projected.z);
          const padding = mobile.matches ? 20 : 40;
          const maxX = (width / 2 - padding) / (Math.abs(worldX + camera.x) + worldWidth / 2);
          const maxBottom = (height - camera.horizon - padding) / Math.max(1, worldTop + worldHeight + camera.y);
          const maxTop = (camera.horizon - padding) / Math.max(1, -worldTop - camera.y);
          const closestDepth = perspective / Math.min(1.15, maxX, maxBottom, maxTop);
          if (person) {
            const hologram = scene.holograms[index];
            if (hologram.started === null && (reduce.matches || (inView && phase >= 0 && assetDepth >= closestDepth))) {
              hologram.started = now;
            }
            // Each scan completes once, then the person stays in the corridor on return visits.
            const time = reduce.matches ? 1 : hologram.started === null ? 0 : clamp((now - hologram.started) / 720);
            if (hologram.started !== null && time < 1) animating = true;
            layer.style.setProperty("--hologram-top", `${(1 - smooth(time)) * 100}%`);
            layer.style.visibility = time > 0 && (reduce.matches || projected.z >= 80) ? "visible" : "hidden";
          } else {
            layer.style.visibility = (!mobile.matches || !asset.hideOnMobile) && (reduce.matches || projected.z >= 80) ? "visible" : "hidden";
          }
          // Once revealed, people follow the same distance attenuation as equipment.
          const distanceClarity = 1 - smooth(clamp((assetDepth - perspective * 1.4) / (missionWorldUnit(height) * 14)));
          const depthOpacity = .3 + .7 * distanceClarity;
          layer.style.opacity = String(reduce.matches ? 1 : (mobile.matches ? .46 : .65) * depthOpacity);
          layer.style.height = `${worldHeight}px`;
          layer.style.width = `${worldWidth}px`;
          const screenX = reduce.matches ? width / 2 + asset.side * width * .25 : width / 2 + projected.x * projection;
          // The corner covers the part of each old-corridor cutout behind the near wall.
          const occluded = occludingEdge === null ? 0 : clamp((screenX + worldWidth * projection / 2 - occludingEdge) / (worldWidth * projection));
          layer.style.clipPath = `inset(0 ${occluded * 100}% 0 0)`;
          layer.style.transform = `translate3d(${screenX}px, ${camera.horizon + projected.y * projection}px, 0) translate(-50%, -50%) scale(${projection})`;
        });
      }
      if (animating) raf = requestAnimationFrame(update);
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };
    const observer = new ResizeObserver(schedule);
    frame.addEventListener(HOME_LOOK_EVENT, schedule);
    observer.observe(frame);
    observer.observe(wallPanels);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduce.addEventListener("change", schedule);
    update();
    return () => {
      frame.removeEventListener(HOME_LOOK_EVENT, schedule);
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduce.removeEventListener("change", schedule);
    };
  }, []);

  return (
    <section ref={root} className={styles.narrative} data-mission-ready={ready} aria-labelledby="home-mission-title">
      <div ref={track} className={styles.track}>
        <div id="partners" className={styles.wallAnchor} data-mission-wall-anchor aria-hidden="true" />
        <div ref={viewport} className={styles.viewport} data-mission-viewport>
          <canvas className={styles.corridor} data-mission-corridor aria-hidden="true" />
          <div className={styles.branchDetails} data-mission-branch aria-hidden="true">
            <div className={styles.branchNurse} data-branch-nurse>
              <Image src="/media/hospital/corridor-blueprint/02-nurse-tablet.webp" alt="" fill sizes="(max-width: 767px) 20vw, 15vw" className={styles.image} />
            </div>
            <div className={styles.branchSign} data-branch-sign>
              <span><svg viewBox="0 0 32 16" fill="none"><path d="M31 8H3m7-7L3 8l7 7" /></svg><T>Αναμονή</T></span>
            </div>
          </div>
          <HomeOpeningScene />
          <MissionCorridorWindow />
          <div className={styles.atmosphere} aria-hidden="true" />
          <div className={styles.intro}>
            <p className={styles.kicker}><span aria-hidden="true" /><T>{"Λίγα λόγια για το νοσοκομείο"}</T></p>
            <h2 id="home-mission-title"><T>{"Αποστολή"}</T></h2>
            <p className={styles.lead}><T>{"Στην υπηρεσία της υγείας. Με επίκεντρο τον άνθρωπο."}</T></p>
          </div>
          <div className={styles.scenes}>
            {SCENES.map((scene, index) => (
              <article key={scene.body} className={styles.scene} data-mission-scene={index + 1}>
                <div className={styles.space}>
                  <div className={styles.world} data-mission-world>
                    {scene.assets.map((asset) => (
                      <div key={asset.file} data-mission-layer data-kind={isPerson(asset) ? "person" : "equipment"} className={styles.layer} aria-hidden="true"
                        style={{ zIndex: Math.round(10 - asset.zOffsetMeters) }}>
                        <div className={isPerson(asset) ? styles.hologramBody : styles.assetBody}>
                          <Image src={`/media/hospital/corridor-blueprint/${asset.file}.webp`} alt="" fill
                            sizes="(max-width: 767px) 75vw, 45vw" className={styles.image} />
                        </div>
                        {isPerson(asset) ? <div className={styles.hologramScan}>
                          <Image src={`/media/hospital/corridor-blueprint/${asset.file}.webp`} alt="" fill
                            sizes="(max-width: 767px) 75vw, 45vw" className={styles.image} />
                        </div> : null}
                      </div>
                    ))}
                    <div className={styles.copy} data-mission-copy>
                      <h3><T>{scene.title}</T></h3>
                      <p><T>{scene.body}</T></p>
                      {index === SCENES.length - 1 ? <CtaLink href="/organization" size="lg" className={styles.cta}><T>{"Οργανόγραμμα"}</T></CtaLink> : null}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <HomePartners />
        </div>
      </div>
    </section>
  );
}
