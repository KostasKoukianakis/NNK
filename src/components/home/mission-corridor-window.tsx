"use client";

import { useState } from "react";
import { HospitalEditorialImage } from "@/components/content/hospital-editorial-image";
import { useLocale } from "@/components/i18n/locale-provider";
import styles from "./home-mission-entrance.module.css";

export function MissionCorridorWindow() {
  const locale = useLocale();
  const [original, setOriginal] = useState(false);
  return (
    <button type="button" className={styles.window} data-mission-window
      aria-label={locale === "en" ? "View the operating room photograph in its original colours" : "Προβολή της φωτογραφίας του χειρουργείου στα φυσικά της χρώματα"}
      aria-pressed={original} onClick={() => setOriginal(value => !value)}>
      <div className={styles.windowGlass}>
        <HospitalEditorialImage src="/media/hospital/operating-room.jpg"
          alt={locale === "en" ? "Surgical care at the Naval Hospital of Crete" : "Χειρουργική φροντίδα στο Ναυτικό Νοσοκομείο Κρήτης"}
          sizes="(max-width: 767px) 90vw, 70vw" objectPositionY={.3} />
      </div>
    </button>
  );
}
