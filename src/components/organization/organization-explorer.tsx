"use client";

import { useState } from "react";
import { flushSync } from "react-dom";
import { ArrowUpRight, Plus } from "lucide-react";
import { Text as T } from "@/components/i18n/locale-provider";
import { Localized, LocalizedImage as Image, LocalizedLink as Link } from "@/components/i18n/localized";
import { findOrgNode, orgPath, type OrgNode } from "@/lib/content/organogram";
import { getLenisInstance } from "@/lib/scrollControl";
import { CtaLink } from "@/components/ui/button";
import { BlueprintArt } from "./blueprint-art";
import styles from "./organization-blueprint.module.css";

const DESTINATIONS: Record<string, { href: string; label: string }> = {
  diy: { href: "/departments", label: "Κλινικές και τμήματα" },
  dny: { href: "/p/organosi/nosileftiki", label: "Νοσηλευτική Υπηρεσία" },
  ddy: { href: "/p/organosi/dioikitiki", label: "Διοικητική Υπηρεσία" },
  dou: { href: "/p/organosi/oikonomiki", label: "Οικονομική Υπηρεσία" },
  dfy: { href: "/p/organosi/farmakeftiki", label: "Φαρμακευτική Υπηρεσία" },
};

function PositionProfile({ node }: { node: OrgNode }) {
  const destination = DESTINATIONS[node.id] ?? (node.href ? { href: node.href, label: "Γνωρίστε την υπηρεσία" } : undefined);
  return <>
    <div className={styles.profileVisual}>
      {node.image
        ? <Image src={node.image} alt={node.imageAlt ?? node.title} fill sizes="(max-width: 760px) 90vw, 45vw" />
        : <div className={styles.profileDrawing} aria-hidden="true"><BlueprintArt /></div>}
    </div>
    <div className={styles.profileCopy}>
      <p className={styles.eyebrow}><T>{node.id === "diefthyntis" || node.id === "ypodiefthyntis" ? "Διοίκηση" : "Διεύθυνση υπηρεσίας"}</T></p>
      <h2><T>{node.subtitle && node.id !== "diefthyntis" && node.id !== "ypodiefthyntis" ? node.subtitle : node.title}</T></h2>
      {node.name && <p className={styles.person}><T>{node.name}</T>{node.rank && <small><T>{node.rank}</T></small>}</p>}
      <p className={styles.bio}><T>{node.bio}</T></p>
      {destination && <CtaLink className={styles.profileAction} href={destination.href} variant="accent" size="lg"><T>{destination.label}</T></CtaLink>}
    </div>
  </>;
}

function Branch({ node, selected, path, onSelect, onPreview }: {
  node: OrgNode; selected: string; path: string[]; onSelect: (id: string) => void; onPreview: (id: string | null) => void;
}) {
  return (
    <li className={styles.branch} data-path={path.includes(node.id)}>
      <span className={styles.branchConnector} aria-hidden="true" />
      <button type="button" className={styles.node} data-selected={selected === node.id}
        aria-pressed={selected === node.id} aria-controls={`organization-profile organization-inline-${node.id}`}
        onClick={(event) => {
          const button = event.currentTarget;
          if (window.matchMedia("(max-width: 760px)").matches) {
            // Measure after the previous inline profile has collapsed.
            flushSync(() => onSelect(node.id));
            const lenis = getLenisInstance();
            if (lenis) {
              lenis.resize();
              lenis.scrollTo(button, { offset: -100, immediate: true });
            } else {
              button.scrollIntoView({ block: "start", behavior: "instant" });
            }
          } else {
            onSelect(node.id);
          }
        }} onPointerEnter={() => onPreview(node.id)} onPointerLeave={() => onPreview(null)}
        onFocus={() => onPreview(node.id)} onBlur={() => onPreview(null)}>
        <span className={styles.nodeCode}><span aria-hidden="true" /> <T>{node.title}</T></span>
        {node.subtitle && <span className={styles.nodeSubtitle}><T>{node.subtitle.replace(/^Διεύθυνση /, "")}</T></span>}
        <Plus size={14} aria-hidden="true" className={styles.nodePlus} />
      </button>
      <div id={`organization-inline-${node.id}`} className={styles.mobileProfile} hidden={selected !== node.id}>
        {selected === node.id && <PositionProfile node={node} />}
      </div>
      {node.children?.length ? <ul className={styles.branches}>{node.children.map(child => (
        <Branch key={child.id} node={child} selected={selected} path={path} onSelect={onSelect} onPreview={onPreview} />
      ))}</ul> : null}
    </li>
  );
}

export function OrganizationExplorer({ root }: { root: OrgNode }) {
  const [selected, setSelected] = useState(root.id);
  const [preview, setPreview] = useState<string | null>(null);
  const node = findOrgNode(selected, root) ?? root;
  const path = orgPath(preview ?? selected, root);

  return (
    <section id="organization-structure" className={styles.blueprint}>
      <div className={styles.wrap}>
        <header className={styles.hero}>
          <div>
            <p className={styles.eyebrow}><span /> <T>{"Οργάνωση / Οργανόγραμμα"}</T></p>
            <h1 className={styles.title}><T>{"Η δομή"}</T><br /><span><T>{"της φροντίδας."}</T></span></h1>
          </div>
          <div className={styles.heroAside}>
            <p><T>{"Άνθρωποι και υπηρεσίες, με μια κοινή αποστολή. Εξερευνήστε πώς συνδέονται οι διευθύνσεις του Ναυτικού Νοσοκομείου Κρήτης."}</T></p>
          </div>
        </header>

        <div className={styles.board} id="organization-board">
          <div className={styles.map}>
            <div className={styles.boardHeading}><h2><T>{"Επιτελείο του ΝΝΚ"}</T></h2><span>ΝΝΚ / 01</span></div>
            <Localized as="nav" aria-label="Οργανόγραμμα νοσοκομείου" className={styles.chart}>
              <ul className={styles.tree}><Branch node={root} selected={selected} path={path} onSelect={setSelected} onPreview={setPreview} /></ul>
            </Localized>
            <p className={styles.mapHint}><Plus size={15} aria-hidden="true" /><T>{"Επιλέξτε μια θέση για πληροφορίες"}</T></p>
          </div>

          <section id="organization-profile" className={styles.profile} aria-live="polite" aria-atomic="true">
            <div key={node.id} className={styles.profileContent}>
              <PositionProfile node={node} />
            </div>
          </section>
        </div>
        <div className={styles.nextSection}><span><T>{"Πέντε διευθύνσεις. Μία συντονισμένη λειτουργία."}</T></span><Link href="/departments"><T>{"Γνωρίστε τις κλινικές"}</T><ArrowUpRight size={20} aria-hidden="true" /></Link></div>
      </div>
    </section>
  );
}
