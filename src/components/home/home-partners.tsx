"use client";

import { useCms } from "@/components/cms/provider";
import { Text as T, useLocale } from "@/components/i18n/locale-provider";
import { HOSPITAL } from "@/lib/constants";
import type { CSSProperties } from "react";
import styles from "./home-partners.module.css";

const GRID_SLOTS = [
  { col: 1, row: 2 },
  { col: 2, row: 2 },
  { col: 3, row: 1 },
  { col: 4, row: 2 },
  { col: 5, row: 2 },
  { col: 6, row: 2 },
  { col: 3, row: 3 },
  { col: 5, row: 3 },
] as const;

const STATS = [
  { value: HOSPITAL.annualOutpatientVisits, suffix: "+", label: "Ραντεβού εξωτερικών / έτος" },
  { value: HOSPITAL.annualAdmissions, suffix: "+", label: "Εισαγωγές ασθενών / έτος" },
  { value: String(HOSPITAL.beds), label: "Κλίνες εν καιρώ ειρήνης" },
  { value: String(HOSPITAL.bedsSurge), label: "Κλίνες σε κινητοποίηση" },
  { value: String(HOSPITAL.operatingRooms), label: "Χειρουργικές αίθουσες" },
  { value: "24ωρο", label: "Ιατρείο επειγόντων" },
  { value: "Δίμηνο", label: "Κλιμάκια σε κέντρα υγείας Κρήτης" },
  { value: "ΣΞ·ΠΝ·ΠΑ", label: "Ένοπλες Δυνάμεις & Σώματα Ασφαλείας", detail: "Στρατός Ξηράς · Πολεμικό Ναυτικό · Πολεμική Αεροπορία" },
] as const;

export function HomePartners() {
  const locale = useLocale();
  const { texts } = useCms();

  return (
    <section className={styles.wall} data-mission-wall data-reveal-ready="false" aria-labelledby="partners-heading">
      <div className={styles.panels} data-mission-wall-panels>
        <div className={styles.intro}>
          <p className={styles.kicker}><span aria-hidden="true" /><T>{"Το ΝΝΚ σε αριθμούς"}</T></p>
          <h2 id="partners-heading"><T>{"Παραγόμενο έργο"}</T><br /><T>{"νοσοκομείου"}</T></h2>
          <p className={styles.description}><T>{"Το Ναυτικό Νοσοκομείο Κρήτης αποτελεί πυλώνα του στρατιωτικού συστήματος υγείας στη Σούδα, παρέχοντας ιατρικές και νοσηλευτικές υπηρεσίες στο προσωπικό των Ενόπλων Δυνάμεων, στα Σώματα Ασφαλείας, στους απόστρατους και στις οικογένειές τους, καθώς και σε συμμάχους και συνεργαζόμενους φορείς της Κρήτης."}</T></p>
        </div>
        <ul className={styles.stats}>
          {STATS.map((stat, index) => (
            <li key={stat.label} className={styles.card} data-home-reveal="stat" data-reveal-delay={(index % 3) * 85}
              style={{ "--stat-col": GRID_SLOTS[index].col, "--stat-row": GRID_SLOTS[index].row } as CSSProperties}>
              <p className={styles.label}><T>{stat.label}</T></p>
              <p className={`${styles.value}${"detail" in stat ? ` ${styles.branchesValue}` : ""}`}>
                <T>{typeof stat.value === "number" ? texts[String(stat.value)]?.[locale] ?? new Intl.NumberFormat(locale === "en" ? "en-GB" : "el-GR").format(stat.value) : stat.value}</T>
                {"suffix" in stat ? <span>{stat.suffix}</span> : null}
              </p>
              {"detail" in stat && <p className={styles.detail}><T>{stat.detail}</T></p>}
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.progress} aria-hidden="true"><span /></div>
    </section>
  );
}
