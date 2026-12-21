"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, UserRound, X } from "lucide-react";
import { Text as T, useLocale } from "@/components/i18n/locale-provider";
import { LocalizedLink as Link } from "@/components/i18n/localized";
import { HospitalEditorialImage } from "./hospital-editorial-image";
import { getLenisInstance } from "@/lib/scrollControl";
import type { OrgNode } from "@/lib/content/organogram";

export type HospitalProfile = OrgNode & { detailHref?: string };

function PortraitPlaceholder() {
  return <span className="hospital-portrait-placeholder"><span className="hospital-placeholder-code" aria-hidden="true">[ ΝΝΚ ]</span><UserRound strokeWidth={0.65} aria-hidden="true" /><span className="hospital-placeholder-label"><T>{"Φωτογραφία προσεχώς"}</T></span></span>;
}

export function HospitalTeam({ people }: { people: HospitalProfile[] }) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [closing, setClosing] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const locale = useLocale();
  const selected = selectedIndex === null ? null : people[selectedIndex];
  const isOpen = selectedIndex !== null;

  useEffect(() => {
    if (!isOpen) return;
    dialog.current?.showModal();
    const lenis = getLenisInstance();
    const wasStopped = lenis?.isStopped;
    lenis?.stop();
    return () => { if (!wasStopped) lenis?.start(); };
  }, [isOpen]);

  useEffect(() => () => { if (closeTimer.current) clearTimeout(closeTimer.current); }, []);

  function close() {
    if (closing) return;
    setClosing(true);
    closeTimer.current = setTimeout(() => {
      dialog.current?.close();
      closeTimer.current = null;
    }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 300);
  }

  function navigate(direction: number) {
    setSelectedIndex((current) => ((current ?? 0) + direction + people.length) % people.length);
    dialog.current?.scrollTo({ top: 0 });
  }

  return (
    <>
      <div className="hospital-team-grid">
        {people.map((person, index) => (
          <article key={person.id} id={person.id === "diefthyntis" ? "dioikitis" : undefined} className="hospital-person">
            <button type="button" className="hospital-person-button" onClick={(event) => { opener.current = event.currentTarget; setClosing(false); setSelectedIndex(index); }} aria-haspopup="dialog">
              <span className="hospital-person-photo">
                {person.image ? <HospitalEditorialImage src={person.image} alt={person.imageAlt ?? person.name ?? person.title} natural portrait sizes="(max-width: 991px) 48vw, 25vw" /> : <PortraitPlaceholder />}
                <span className="hospital-person-arrow" aria-hidden="true"><ArrowUpRight strokeWidth={1.3} /></span>
              </span>
              <span className="hospital-person-name"><T>{person.name ?? person.title}</T></span>
              <span className="hospital-person-role"><T>{person.name ? person.title : (person.subtitle ?? "Ναυτικό Νοσοκομείο Κρήτης")}</T></span>
              {person.rank ? <span className="hospital-person-rank"><T>{person.rank}</T></span> : null}
            </button>
          </article>
        ))}
      </div>
      <dialog ref={dialog} className="hospital-profile" data-closing={closing} aria-labelledby="hospital-profile-title" aria-describedby="hospital-profile-bio" data-lenis-prevent
        onCancel={(event) => { event.preventDefault(); close(); }}
        onClose={() => { setSelectedIndex(null); setClosing(false); opener.current?.focus({ preventScroll: true }); }}
        onClick={(event) => { const rect = event.currentTarget.getBoundingClientRect(); if (event.target === event.currentTarget && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) close(); }}>
        <div className="hospital-profile-content">
          <div className="hospital-profile-toolbar">
            <button type="button" onClick={() => navigate(-1)} aria-label={locale === "el" ? "Προηγούμενο πρόσωπο" : "Previous person"}><ArrowLeft size={22} aria-hidden="true" /></button>
            <span aria-live="polite">{String((selectedIndex ?? 0) + 1).padStart(2, "0")} — {String(people.length).padStart(2, "0")}</span>
            <button type="button" onClick={() => navigate(1)} aria-label={locale === "el" ? "Επόμενο πρόσωπο" : "Next person"}><ArrowRight size={22} aria-hidden="true" /></button>
            <button type="button" className="hospital-profile-close" onClick={close} aria-label={locale === "el" ? "Κλείσιμο" : "Close"}><X size={24} aria-hidden="true" /></button>
          </div>
          {selected ? <>
            <div className="hospital-profile-heading" key={selected.id}>
              <div className="hospital-profile-photo">{selected.image ? <HospitalEditorialImage src={selected.image} alt={selected.imageAlt ?? selected.title} natural sizes="(max-width: 600px) 36vw, 24vw" /> : <PortraitPlaceholder />}</div>
              <div>
                <h3 id="hospital-profile-title"><T>{selected.name ?? selected.subtitle ?? selected.title}</T></h3>
                <p className="hospital-kicker"><T>{selected.title}</T></p>
                {selected.rank ? <p className="hospital-profile-rank"><T>{selected.rank}</T></p> : null}
                <Link href={selected.detailHref ?? "/organization"} className="hospital-text-link" onClick={() => dialog.current?.close()}><T>{"Περισσότερες πληροφορίες"}</T><ArrowUpRight size={20} aria-hidden="true" /></Link>
              </div>
            </div>
            <div className="hospital-profile-bio"><ArrowUpRight strokeWidth={1} aria-hidden="true" /><p id="hospital-profile-bio"><T>{selected.bio}</T></p></div>
          </> : null}
        </div>
      </dialog>
    </>
  );
}
