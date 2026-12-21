"use client";
import { Text as T } from "@/components/i18n/locale-provider";
import { StructureIllustration, type StructureVisualKind } from "./structure-illustration";

import { useEffect, useRef, type PointerEvent, type RefObject } from "react";
import { LocalizedLink as Link } from "@/components/i18n/localized";
import { ArrowUpRight } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { CtaLink } from "@/components/ui/button";
import { FULL_BLEED } from "@/components/ui/glass";
import { cn } from "@/lib/utils";

type StructureItem = {
  label: string;
  title: string;
  body: string;
  href: string;
  visual: StructureVisualKind;
};

/**
 * NNA homepage “βασικές δομές” mapped to what NNK actually offers in Souda.
 * Skips Athens-only units (ΝΝΠ, ΚΕΦΠ).
 */
const STRUCTURES: StructureItem[] = [
  {
    label: "Εξωτερικά",
    title: "Πρόγραμμα εξωτερικών ιατρείων",
    body: "Ραντεβού μόνο κατόπιν προγραμματισμού. Τέσσερις τομείς και μικτή πτέρυγα στη Σούδα.",
    href: "/outpatient",
    visual: "outpatient",
  },
  {
    label: "Χειρουργείο",
    title: "Λίστα χειρουργείου",
    body: "Δύο χειρουργικές αίθουσες. Το πρόγραμμα ορίζεται από την κλινική· ο ασθενής ενημερώνεται από τη γραμματεία.",
    href: "/p/asthenis/lista-cheirourgeiou",
    visual: "surgery",
  },
  {
    label: "Πρόσβαση",
    title: "Χάρτης νοσοκομείου",
    body: "Κτίριο τριών ορόφων στη Σούδα. Στην είσοδο η γραμματεία κατευθύνει· δεν δημοσιεύεται εσωτερικός χάρτης ορόφων.",
    href: "/access",
    visual: "map",
  },
  {
    label: "Δικαιούχοι",
    title: "Δικαιούχοι νοσηλείας",
    body: "Ενεργό και απόστρατο προσωπικό ΕΔ και Σωμάτων Ασφαλείας, οικογένειες, σύμμαχοι Σούδας και ειδικές κατηγορίες.",
    href: "/eligibility",
    visual: "eligibility",
  },
  {
    label: "Φαρμακείο",
    title: "Στρατιωτικό φαρμακείο",
    body: "Υποκατάστημα στον 1ο όροφο του ΝΝΚ. Εξυπηρέτηση καθημερινά 09:00–13:00, τηλέφωνο 28210 82619.",
    href: "/p/farmakeio",
    visual: "pharmacy",
  },
  {
    label: "Εκπαίδευση",
    title: "Εκπαίδευση προσωπικού",
    body: "Η εκπαίδευση ιατρικού και νοσηλευτικού προσωπικού είναι μέρος της αποστολής του ΝΝΚ στη Σούδα.",
    href: "/p/organosi/nosileftiki/organosi",
    visual: "education",
  },
  {
    label: "Παράπονα",
    title: "Παράπονα και υποδείξεις",
    body: "Υποβάλετε ηλεκτρονικά παράπονα και υποδείξεις στην αρμόδια υπηρεσία του ΝΝΚ, χωρίς δεδομένα υγείας.",
    href: "/p/asthenis/parapona",
    visual: "complaints",
  },
  {
    label: "Ικανοποίηση",
    title: "Ερωτηματολόγιο ικανοποίησης",
    body: "Συμπληρώστε ανώνυμα το ηλεκτρονικό ερωτηματολόγιο μετά την εξέταση ή το εξιτήριο.",
    href: "/p/asthenis/erotimatologia",
    visual: "survey",
  },
  {
    label: "Δικαιώματα",
    title: "Δικαιώματα και υποχρεώσεις",
    body: "Γραφείο προστασίας δικαιωμάτων ασθενών. Αιτήματα φακέλου μόνο μέσω γραμματείας.",
    href: "/rights",
    visual: "rights",
  },
  {
    label: "Οδοντιατρική",
    title: "Οδοντιατρικό ιατρείο",
    body: "Γενική οδοντιατρική στη Σούδα κατόπιν ραντεβού. Εξειδικευμένα τμήματα Αθήνας επιβεβαιώνονται χωριστά.",
    href: "/departments/odontiatriko",
    visual: "dental",
  },
  {
    label: "Επείγοντα",
    title: "24ωρο ΤΕΠ",
    body: "Ιατρείο επειγόντων χωρίς ραντεβού. Τηλέφωνα 28210 82538 και 28210 82414.",
    href: "/emergency",
    visual: "emergency",
  },
  {
    label: "Υπερβαρική",
    title: "Υπερβαρική κάλυψη",
    body: "Καταδυτική ετοιμότητα νότιου ελλαδικού χώρου και νοτιοανατολικού Αιγαίου. Όχι ΜΕΘ με μηχανικό αερισμό.",
    href: "/departments/ypervariki",
    visual: "hyperbaric",
  },
];

function StructureCard({ item }: { item: StructureItem }) {
  function tilt(event: PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.setProperty("--card-tilt-x", `${-y * 5}deg`);
    card.style.setProperty("--card-tilt-y", `${x * 7}deg`);
    card.style.setProperty("--card-art-x", `${x * 8}px`);
    card.style.setProperty("--card-art-y", `${y * 8}px`);
  }
  function resetTilt(event: PointerEvent<HTMLAnchorElement>) {
    for (const name of ["--card-tilt-x", "--card-tilt-y", "--card-art-x", "--card-art-y"]) event.currentTarget.style.removeProperty(name);
  }
  return (
    <Link
      href={item.href}
      onPointerMove={tilt}
      onPointerLeave={resetTilt}
      className="structure-card group relative flex h-full w-full flex-col overflow-hidden rounded-[0.375em] bg-[var(--blue)] text-white no-underline"
    >
      <div className="pointer-events-none absolute inset-0 z-10 flex items-start justify-between p-[0.5em_0.5em_1em_1.25em]">
        <span className="mt-[0.375em] rounded-[0.1875em] bg-white/15 px-[0.8em] py-[0.55em] font-mono text-[0.6em] uppercase tracking-[0.01em]">
          <T>{item.label}</T>
        </span>
        <span
          aria-hidden="true"
          className="flex size-[2.25em] items-center justify-center rounded-[3px] bg-white text-[var(--blue)]"
        >
          <ArrowUpRight className="size-[0.9em]" strokeWidth={2.4} />
        </span>
      </div>

      <div className="structure-visual w-full shrink-0">
        <StructureIllustration kind={item.visual} />
      </div>

      <div className="mt-[1.5em] flex flex-col gap-3 px-[1.25em] pb-[1.25em] pt-[0.5em]">
        <h3 className="text-[1.45em] font-normal leading-none tracking-[-0.02em] whitespace-normal">
          <T>{item.title}</T>
        </h3>
        <p className="text-[1em] font-medium leading-[1.3] tracking-[-0.005em] whitespace-normal text-white/90">
          <T>{item.body}</T>
        </p>
      </div>
    </Link>
  );
}

function useStructuresCarousel(
  stageRef: RefObject<HTMLDivElement | null>,
  trackRef: RefObject<HTMLDivElement | null>,
  boxRef: RefObject<HTMLDivElement | null>,
  enabled: boolean,
) {
  useEffect(() => {
    if (!enabled) return;

    const stage = stageRef.current;
    const cardsBox = boxRef.current;
    const track = trackRef.current;
    if (!stage || !cardsBox || !track) return;

    const items = Array.from(track.querySelectorAll<HTMLElement>(".structure-item"));
    if (!items.length) return;

    let currentX = 0;
    let targetX = 0;
    let startX = 0;
    let endX = 0;
    let moveX = 0;
    let travelScroll = 1;
    let cardGap = 0;
    let raf = 0;
    let ticking = false;
    let resizeTimer: ReturnType<typeof setTimeout> | null = null;

    const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    const measure = () => {
      if (!window.matchMedia("(min-width: 992px)").matches) {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        ticking = false;
        items.forEach((el) => {
          el.style.transform = "";
        });
        return false;
      }

      const last = items[items.length - 1];
      if (!last) return false;

      const trackInset = track.getBoundingClientRect().left - cardsBox.getBoundingClientRect().left;
      cardGap = parseFloat(getComputedStyle(track).columnGap) || 0;
      startX = (cardsBox.clientWidth - items[0].offsetWidth) / 2 - trackInset;
      endX = (cardsBox.clientWidth - last.offsetWidth) / 2 - last.offsetLeft - trackInset;
      moveX = Math.max(1, startX - endX);
      travelScroll = moveX * (window.innerWidth < 1440 ? 1.75 : 1.4);
      stage.style.height = `${window.innerHeight + travelScroll}px`;
      return true;
    };

    const updateTargetFromScroll = () => {
      // Match the horizontal travel to the sticky interval without idle scroll at either end.
      const passed = -stage.getBoundingClientRect().top;
      const progress = clamp(passed / travelScroll, 0, 1);
      targetX = startX - moveX * progress;
    };

    const render = () => {
      ticking = false;
      currentX = lerp(currentX, targetX, 0.14);

      const trackLeft = track.getBoundingClientRect().left;
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      items.forEach((el) => {
        const vx = trackLeft + el.offsetLeft + currentX;
        const s = Math.min(1, (vh - 200) / el.offsetHeight);
        const step = el.offsetWidth + cardGap;
        const distance = (vx + el.offsetWidth / 2 - vw / 2) / step;
        const halfSpace = (vh - el.offsetHeight * s) / 2;
        const y = clamp(distance * el.offsetHeight * 0.15, 110 - halfSpace, halfSpace - 40);
        const rotation = clamp(distance * 1.5, -6, 6);
        el.style.transform = `translate3d(${currentX.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${rotation.toFixed(2)}deg) scale(${s.toFixed(3)})`;
      });
      cardsBox.style.setProperty("--structures-progress", String(clamp((startX - currentX) / moveX, 0, 1)));

      if (Math.abs(currentX - targetX) > 0.2) {
        raf = requestAnimationFrame(render);
        ticking = true;
      } else {
        raf = 0;
      }
    };

    const requestRender = () => {
      if (!window.matchMedia("(min-width: 992px)").matches) return;
      updateTargetFromScroll();
      if (!ticking) {
        ticking = true;
        raf = requestAnimationFrame(render);
      }
    };

    if (measure()) {
      updateTargetFromScroll();
      currentX = targetX;
      requestRender();
    }

    const onScroll = () => requestRender();
    const onResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (measure()) {
          updateTargetFromScroll();
          currentX = targetX;
          requestRender();
        } else {
          stage.style.height = "";
        }
      }, 200);
    };

    const observer = new ResizeObserver(onResize);
    items.forEach((item) => observer.observe(item));
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      observer.disconnect();
      if (resizeTimer) clearTimeout(resizeTimer);
      if (raf) cancelAnimationFrame(raf);
      items.forEach((el) => {
        el.style.transform = "";
      });
      stage.style.height = "";
    };
  }, [stageRef, trackRef, boxRef, enabled]);
}

export function HomeStructures() {
  const stageRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  useStructuresCarousel(stageRef, trackRef, boxRef, !reduceMotion);

  return (
    <section id="structures" data-header-theme="light" className="home-light-section relative z-[2]">
      <div className="structures-wrapper py-[8em] lg:py-[13em]">
        <div className={cn(FULL_BLEED, "flex flex-col gap-10 min-[992px]:flex-row min-[992px]:items-end min-[992px]:justify-between min-[992px]:gap-16")}>
          <h2 data-home-reveal="heading" className="structures-heading text-[clamp(3.5rem,8vw,7.2rem)] font-normal leading-none tracking-[-0.02em]"><T>{"Βασικές δομές"}</T><br /><T>{"και υπηρεσίες"}</T></h2>
          <div className="flex w-full max-w-[36rem] flex-col gap-6 min-[992px]:pb-1">
            <p data-home-reveal="copy" data-reveal-delay="100" className="text-[clamp(1.35rem,1.85vw,1.75rem)] font-medium leading-[1.3] tracking-[-0.01em]"><T>{"Στο Ναυτικό Νοσοκομείο Κρήτης η φροντίδα συνδυάζει τη στρατιωτική ιατρική με σύγχρονη γνώση και τεχνολογία. Με σεβασμό και σαφή πρωτόκολλα, στεκόμαστε δίπλα σε κάθε δικαιούχο στη Σούδα και την Κρήτη."}</T></p>
            <div data-home-reveal="action" data-reveal-delay="180">
              <CtaLink href="/eligibility" variant="accent" size="lg" className="border border-[var(--blue)]/15 focus-visible:outline-[var(--blue)]"><T>{"Δικαιούχοι"}</T></CtaLink>
            </div>
          </div>
        </div>

        {/* Desktop sticky horizontal carousel */}
        <div ref={stageRef} className="structures-stage mt-[5em] hidden min-[992px]:block">
          <div
            ref={boxRef}
            className="structures-cms flex h-screen min-h-screen items-center overflow-hidden"
          >
            <div className="structures-collection h-full w-full overflow-visible">
              <div ref={trackRef} className="structures-list relative flex h-full w-max items-center gap-[clamp(2.5rem,5.5vw,6rem)]">
                {STRUCTURES.map((item) => (
                  <div
                    key={item.href}
                    className="structure-item w-[clamp(20rem,26vw,30rem)] shrink-0 origin-center will-change-transform"
                  >
                    <StructureCard item={item} />
                  </div>
                ))}
              </div>
            </div>
            <div className="structures-progress" aria-hidden="true"><span /></div>
          </div>
        </div>

        {/* Mobile / tablet stack */}
        <div className={`${FULL_BLEED} mt-12 grid gap-5 sm:grid-cols-2 min-[992px]:hidden`}>
          {STRUCTURES.map((item) => (
            <div key={`m-${item.href}`} className="min-h-[30rem]" data-home-reveal="card">
              <StructureCard item={item} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
