import type { ReactNode } from "react";
import { PixelTransition } from "@/components/visual/pixel-transition";
import styles from "./pye.module.css";

export function PyeBlueSection({ children }: { children: ReactNode }) {
  return (
    <>
      <PixelTransition from="var(--hospital-surface)" to="var(--blue)" seed={220} />
      <div className={styles.preventionSurface} data-header-theme="dark">{children}</div>
      <PixelTransition from="var(--blue)" to="var(--hospital-surface)" seed={340} />
    </>
  );
}
