"use client";

import { HeartPulse, UserRound } from "lucide-react";
import { createContext, useContext, useState } from "react";
import styles from "./dashboard.module.css";

export const DashboardArtworkContext = createContext({ heart: false, figure: false });

export function DashboardArtwork({ kind = "heart" }: { kind?: "heart" | "figure" }) {
  const [unavailable, setUnavailable] = useState(false);
  const available = useContext(DashboardArtworkContext)[kind];
  const Icon = kind === "heart" ? HeartPulse : UserRound;
  return <div className={`${styles.artwork} ${kind === "heart" ? styles.artworkHeart : styles.artworkFigure}`} aria-hidden="true">
    <div className={styles.artworkOrbit} /><div className={`${styles.artworkOrbit} ${styles.artworkOrbitSecond}`} />
    {available && !unavailable ? (
      // These transparent assets retain their original filenames and have a vector fallback.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={`/images/dashboard/${kind === "heart" ? "Translucent%20Blue%20Glass%20Heart.webp" : "Translucent%20Anatomical%20Mannequin%20Bust.webp"}`} alt="" onError={() => setUnavailable(true)} />
    ) : <div className={styles.artworkGlass}><Icon strokeWidth={1.15} /></div>}
    <span className={styles.artworkGlint} />
  </div>;
}
