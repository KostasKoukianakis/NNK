"use client";

import { useId, useState, type ChangeEvent } from "react";
import { Search, Phone, Mail } from "lucide-react";
import { Text as T, useTranslator } from "@/components/i18n/locale-provider";
import { LocalizedLink as Link } from "@/components/i18n/localized";
import { Localized } from "@/components/i18n/localized";
import type { InfoRow, InfoSection } from "@/lib/content/patient-pages";
import { formatPhoneHref } from "@/lib/utils";
import styles from "./patient-pages.module.css";

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s/g, "");
}

export function PatientContactRows({ rows }: { rows: InfoRow[] }) {
  return <dl className={styles.contactRows}>{rows.map(row => (
    <div className={styles.contactRow} key={row.label}>
      <dt><T>{row.label}</T></dt>
      <dd>{row.phone ? row.value.split(" · ").map(number => (
        <Link key={number} href={formatPhoneHref(number)}><Phone size={16} aria-hidden="true" /><span><T>{number}</T></span></Link>
      )) : row.href ? <Link href={row.href}><Mail size={17} aria-hidden="true" /><span><T>{row.value}</T></span></Link> : <T>{row.value}</T>}</dd>
    </div>
  ))}</dl>;
}

export function PatientDirectory({ sections, ids }: { sections: InfoSection[]; ids: string[] }) {
  const [query, setQuery] = useState("");
  const translate = useTranslator();
  const id = useId();
  const needle = normalize(query);
  const filtered = sections.map(section => ({ ...section, rows: section.rows?.filter(row => normalize(`${row.label} ${translate(row.label)} ${row.value}`).includes(needle)) }));
  const count = filtered.reduce((total, section) => total + (section.rows?.length ?? 0), 0);
  return <div className={styles.directory}>
    <div className={styles.directorySearch}>
      <label htmlFor={id}><T>{"Βρείτε την υπηρεσία που χρειάζεστε"}</T></label>
      <div><Search size={20} aria-hidden="true" /><Localized as="input" id={id} type="search" placeholder="Αναζήτηση υπηρεσίας ή τηλεφώνου" value={query} onChange={(event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value)} /></div>
      <p role="status" aria-live="polite"><T>{"Αποτελέσματα"}</T>: {count}</p>
    </div>
    {filtered.map((section, index) => <section key={section.title} id={ids[index]} className={styles.directoryGroup} hidden={Boolean(needle && !section.rows?.length)}>
      <h2><T>{section.title}</T></h2>
      <div>{section.body?.map(paragraph => <p key={paragraph}><T>{paragraph}</T></p>)}<PatientContactRows rows={section.rows ?? []} /></div>
    </section>)}
    {count === 0 ? <p className={styles.empty}><T>{"Δεν βρέθηκε υπηρεσία. Δοκιμάστε άλλη λέξη ή έναν αριθμό τηλεφώνου."}</T></p> : null}
  </div>;
}
