"use client";
import { useCms, useCmsMedia } from "@/components/cms/provider";

import { useCallback, useEffect, useRef, useState } from "react";
import { LocalizedImage as Image } from "@/components/i18n/localized";
import { BlueDitherImage } from "@/components/visual/blue-dither-image";
import styles from "./hospital-editorial-image.module.css";

export function HospitalEditorialImage({
  src,
  alt,
  sizes,
  preload = false,
  portrait = false,
  scrollIn = false,
  natural = false,
  objectPositionY,
}: {
  src: string;
  alt: string;
  sizes: string;
  preload?: boolean;
  portrait?: boolean;
  scrollIn?: boolean;
  natural?: boolean;
  objectPositionY?: number;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [ready, setReady] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const onUnavailable = useCallback(() => setUnavailable(true), []);
  useEffect(() => {
    const element = root.current;
    if (!element || natural) return;
    // Only nearby photographs own a WebGL context; the static dither remains the fallback.
    const observer = new IntersectionObserver(([entry]) => {
      setActive(entry.isIntersecting);
      if (!entry.isIntersecting) setReady(false);
    }, { rootMargin: "300px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, [natural]);
  const managedSrc = useCmsMedia(src);
  const replaced = useCms().media[src]?.changed === true;
  const blue = replaced ? managedSrc : src.replace(/\.(jpg|png|webp)$/, "-blue.webp").replace("/hospital/", "/hospital/editorial/");
  const textureSrc = `/_next/image?url=${encodeURIComponent(managedSrc)}&w=${preload ? 1920 : portrait ? 640 : 828}&q=75`;
  const positionY = objectPositionY ?? (portrait ? .4 : .5);
  const imagePosition = objectPositionY === undefined ? undefined : { objectPosition: `50% ${positionY * 100}%` };
  return (
    <div ref={root} className={`hospital-editorial-image ${styles.image}`} data-dither-ready={ready} data-dither-entry={scrollIn && !natural} data-dither-unavailable={unavailable} data-portrait={portrait} data-natural={natural}>
      <Image src={natural ? src : blue} alt={alt} fill sizes={sizes} preload={preload} className="hospital-photo-fallback" style={imagePosition} />
      {active && !natural ? <BlueDitherImage src={textureSrc} ink="#7eacd9" paper="#f2f7fc" local interactive={false} objectPositionY={positionY} scrollIn={scrollIn} onReady={onReady} onUnavailable={onUnavailable} /> : null}
      {!natural ? <Image src={src} alt="" aria-hidden="true" fill sizes={sizes} className="hospital-photo-original" style={imagePosition} /> : null}
    </div>
  );
}
