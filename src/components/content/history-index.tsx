"use client";
import { LocalizedLink as CmsLink } from "@/components/i18n/localized";

import { Text as T } from "@/components/i18n/locale-provider";
import { Localized } from "@/components/i18n/localized";


import { useEffect, useState, type MouseEvent } from "react";
import { getLenisInstance } from "@/lib/scrollControl";

const SECTIONS = [
  { id: "istoriko", label: "Ιστορικό" },
  { id: "apostoli", label: "Αποστολή" },
  { id: "orosima", label: "Ορόσημα" },
  { id: "monada", label: "Μονάδα" },
  { id: "dioikitis", label: "Διοικητής" },
  { id: "grammateia", label: "Γραμματεία" },
  { id: "diatelesantes", label: "Διατελέσαντες" },
] as const;

export function HistoryIndex() {
  const [active, setActive] = useState<(typeof SECTIONS)[number]["id"]>(SECTIONS[0].id);

  useEffect(() => {
    const nodes = SECTIONS.map((section) => document.getElementById(section.id)).filter(
      (node): node is HTMLElement => node instanceof HTMLElement,
    );
    if (!nodes.length) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.35;
      let current = nodes[0].id;
      for (const node of nodes) {
        if (node.getBoundingClientRect().top <= line) current = node.id;
      }
      setActive(current as (typeof SECTIONS)[number]["id"]);
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const lenis = getLenisInstance();
    lenis?.on("scroll", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      lenis?.off("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const jump = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    const lenis = getLenisInstance();
    if (lenis) lenis.scrollTo(target, { offset: -88 });
    else target.scrollIntoView();
    history.replaceState(null, "", `#${id}`);
  };

  return (
    <Localized as="nav" className="hist-index" aria-label="Ενότητες σελίδας">
      <ol>
        {SECTIONS.map((section) => (
          <li key={section.id}>
            <CmsLink
              href={`#${section.id}`}
              aria-current={active === section.id ? "true" : undefined}
              onClick={(event) => jump(event, section.id)}
            >
              <T>{section.label}</T>
            </CmsLink>
          </li>
        ))}
      </ol>
    </Localized>
  );
}
