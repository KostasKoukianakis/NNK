"use client";
import { LocalizedLink as CmsLink } from "@/components/i18n/localized";


import { useState } from "react";
import { Localized } from "@/components/i18n/localized";
import { Text as T } from "@/components/i18n/locale-provider";
import { HOSPITAL } from "@/lib/constants";
import styles from "./patient-pages.module.css";

export function PatientMap() {
  const [loaded, setLoaded] = useState(false);
  const query = encodeURIComponent(`${HOSPITAL.name}, ${HOSPITAL.addressLine}`);
  return <div className={styles.mapFrame}>
    {loaded ? <Localized as="iframe" title="Google Maps — Ναυτικό Νοσοκομείο Κρήτης" src={`https://maps.google.com/maps?q=${query}&z=15&output=embed`}
      loading="lazy" allowFullScreen referrerPolicy="no-referrer" /> : <div className={styles.mapPlaceholder}>
      <p><T>Ο χάρτης παρέχεται από την Google. Αν τον φορτώσετε, το πρόγραμμα περιήγησής σας θα συνδεθεί με την Google και θα ισχύει η πολιτική απορρήτου της.</T></p>
      <button type="button" onClick={() => setLoaded(true)}><T>Φόρτωση χάρτη Google</T></button>
      <CmsLink href={`https://www.google.com/maps/search/?api=1&query=${query}`} target="_blank" rel="noopener noreferrer"><T>Άνοιγμα οδηγιών σε νέα καρτέλα</T></CmsLink>
    </div>}
  </div>;
}
