"use client";

import { useState, type ChangeEvent } from "react";
import { ArrowLeft, ArrowUpRight, Search, X } from "lucide-react";
import { Text as T, useTranslator } from "@/components/i18n/locale-provider";
import { Localized, LocalizedLink as Link } from "@/components/i18n/localized";
import { SECTOR_LABELS } from "@/lib/constants";
import { CtaLink } from "@/components/ui/button";
import type { Department } from "@/types/database";
import { DepartmentPhotograph } from "./department-photograph";
import styles from "./organization-blueprint.module.css";

const ORDER = ["emergency", "surgical", "pathology", "laboratory", "dental", "outpatient"];
const normalize = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("el");

export function MedicalDirectory({ departments }: { departments: Department[] }) {
  const [sector, setSector] = useState("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("cheirourgiki");
  const t = useTranslator();
  const sectors = ORDER.filter(key => departments.some(department => department.sector === key));
  const visible = departments.filter(department => (sector === "all" || department.sector === sector)
    && normalize(`${department.name} ${t(department.name)} ${SECTOR_LABELS[department.sector]}`).includes(normalize(query.trim())));
  const current = visible.find(department => department.slug === selected) ?? visible[0];

  return (
    <section className={styles.blueprint}>
      <div className={styles.wrap}>
        <Link href="/organization" className={styles.back}><ArrowLeft size={18} aria-hidden="true" /><T>{"Οργάνωση"}</T></Link>
        <header className={`${styles.hero} ${styles.directoryHero}`}>
          <div>
            <p className={styles.eyebrow}><span /><T>{"ΔΙΥ · Διεύθυνση Ιατρικής Υπηρεσίας"}</T></p>
            <h1 className={styles.title}><T>{"Κλινικές"}</T><br /><span><T>{"και τμήματα."}</T></span></h1>
          </div>
          <div className={styles.heroAside}><p><T>{"Η ιατρική φροντίδα, συνδεδεμένη. Βρείτε την κλινική που σας ενδιαφέρει και γνωρίστε τις υπηρεσίες και τους ανθρώπους της."}</T></p></div>
        </header>

        <div className={styles.directory}>
          <div className={styles.directoryTools}>
            <div className={styles.boardHeading}><span><T>{"Ευρετήριο υπηρεσιών"}</T></span><span>ΝΝΚ / 02</span></div>
            <Localized as="label" className={styles.search}>
              <Search size={20} aria-hidden="true" />
              <span className="sr-only"><T>{"Αναζήτηση κλινικής"}</T></span>
              <Localized as="input" type="search" value={query} onChange={(event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value)} placeholder="Αναζήτηση κλινικής" />
            </Localized>
            <Localized as="div" className={styles.filters} role="group" aria-label="Φίλτρο ανά τομέα">
              {["all", ...sectors].map(key => <button key={key} type="button" aria-pressed={sector === key} onClick={() => setSector(key)}>
                <T>{key === "all" ? "Όλες οι υπηρεσίες" : SECTOR_LABELS[key]}</T>
                <span>{key === "all" ? departments.length : departments.filter(department => department.sector === key).length}</span>
              </button>)}
            </Localized>
            <label className={styles.mobileFilter}>
              <span><T>{"Τομέας υπηρεσιών"}</T></span>
              <select value={sector} onChange={event => setSector(event.target.value)}>
                <option value="all"><T>{"Όλες οι υπηρεσίες"}</T> ({departments.length})</option>
                {sectors.map(key => <option key={key} value={key}><T>{SECTOR_LABELS[key]}</T> ({departments.filter(department => department.sector === key).length})</option>)}
              </select>
            </label>
          </div>

          <div className={styles.directoryBody}>
            <div className={styles.directoryList}>
              <p className={styles.resultCount} aria-live="polite"><T>{"Υπηρεσίες"}</T> / {String(visible.length).padStart(2, "0")}</p>
              <ul>{visible.map(department => <li key={department.id}>
                <Link href={`/departments/${department.slug}`} className={styles.departmentRow} data-active={department.slug === current?.slug}
                  onPointerMove={event => { if (event.pointerType === "mouse") setSelected(department.slug); }} onFocus={() => setSelected(department.slug)}>
                  <span className={styles.rowMarker} aria-hidden="true" />
                  <span><small><T>{SECTOR_LABELS[department.sector]}</T></small><strong><T>{department.name}</T></strong>{department.location_floor && <span className={styles.rowFloor}><T>{department.location_floor}</T></span>}</span>
                  <ArrowUpRight size={24} aria-hidden="true" />
                </Link>
              </li>)}</ul>
              {!visible.length && <div className={styles.empty}><p><T>{"Δεν βρέθηκε κλινική με αυτά τα κριτήρια."}</T></p><button type="button" onClick={() => { setQuery(""); setSector("all"); setSelected("cheirourgiki"); }}><T>{"Καθαρισμός αναζήτησης"}</T><X size={18} aria-hidden="true" /></button></div>}
            </div>

            {current && <aside className={styles.directoryPreview}>
              <div className={styles.previewSticky}>
                <div className={styles.boardHeading}><span><T>{"Στο επίκεντρο"}</T></span><span aria-hidden="true">+</span></div>
                <div className={styles.previewArt}><DepartmentPhotograph slug={current.slug} /></div>
                <div key={current.slug} className={styles.previewText}>
                  <p className={styles.eyebrow}><T>{SECTOR_LABELS[current.sector]}</T></p>
                  <h2><T>{current.name}</T></h2>
                  <p><T>{current.description}</T></p>
                  <CtaLink href={`/departments/${current.slug}`} className={styles.profileAction} variant="accent" size="lg"><T>{"Γνωρίστε την υπηρεσία"}</T></CtaLink>
                </div>
              </div>
            </aside>}
          </div>
        </div>
        <div className={styles.nextSection}><span><T>{"Δεν είστε σίγουροι σε ποια υπηρεσία να απευθυνθείτε;"}</T></span><Link href="/contact"><T>{"Μιλήστε με τη γραμματεία"}</T><ArrowUpRight size={20} aria-hidden="true" /></Link></div>
      </div>
    </section>
  );
}
