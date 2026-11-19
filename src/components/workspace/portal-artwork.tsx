"use client";

import { HeartPulse, UserRound } from "lucide-react";
import { createContext, useContext, useState } from "react";

export const PortalArtworkContext = createContext({ heart: false, figure: false });

export function PortalArtwork({ kind = "heart" }: { kind?: "heart" | "figure" }) {
  const [unavailable, setUnavailable] = useState(false);
  const available = useContext(PortalArtworkContext)[kind];
  const Icon = kind === "heart" ? HeartPulse : UserRound;
  return (
    <div className={`portal-artwork portal-artwork-${kind}`} aria-hidden="true">
      <div className="portal-artwork-orbit" />
      <div className="portal-artwork-orbit portal-artwork-orbit-second" />
      {available && !unavailable ? (
        // Optional user-supplied artwork has a complete vector fallback.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/images/dashboard/${kind === "heart" ? "Translucent%20Blue%20Glass%20Heart.webp" : "Translucent%20Anatomical%20Mannequin%20Bust.webp"}`} alt="" onError={() => setUnavailable(true)} />
      ) : (
        <div className="portal-artwork-glass"><Icon strokeWidth={1.15} /></div>
      )}
      <span className="portal-artwork-glint" />
    </div>
  );
}
