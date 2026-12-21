"use client";
import { LocalizedLink as CmsLink } from "@/components/i18n/localized";

import { useEffect, useId, useRef } from "react";
import { Text as T } from "@/components/i18n/locale-provider";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "framer-motion";
import { HOSPITAL } from "@/lib/constants";
import { formatPhoneHref } from "@/lib/utils";
import { ContactMessageForm } from "@/components/contact/contact-message-form";
import { CTA_ECG_PATHS, CTA_ECG_VIEWBOX } from "@/lib/circuit-ecg-path";
import styles from "./home-cta.module.css";

gsap.registerPlugin(ScrollTrigger);

function pathLen(el: SVGPathElement) {
  try {
    return el.getTotalLength();
  } catch {
    return 0;
  }
}

export function HomeCta({ eager = false }: { eager?: boolean }) {
  const uid = useId();
  const rootRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const svg = root.querySelector<SVGSVGElement>(".cta-lines-svg");
    const basePaths = svg
      ? Array.from(svg.querySelectorAll<SVGPathElement>(".cta-base"))
      : [];
    const pulsePaths = svg
      ? Array.from(svg.querySelectorAll<SVGPathElement>(".cta-pulse-path"))
      : [];

    const mobileNoDraw =
      typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches;
    const instant = Boolean(reduceMotion) || mobileNoDraw;

    const ctx = gsap.context(() => {
      let started = false;

      function startPulseLoops() {
        pulsePaths.forEach((p, i) => {
          const len = pathLen(p);
          if (!len) return;
          const seg = Math.max(48, len * 0.045);
          p.style.strokeDasharray = `${seg} ${len}`;
          p.style.strokeDashoffset = "0";
          gsap.set(p, { opacity: 1 });
          gsap.to(p, {
            strokeDashoffset: -(len + seg),
            duration: 3.4 + i * 0.15,
            ease: "none",
            repeat: -1,
          });
        });
      }

      function drawLinesThenLoop(skipDraw: boolean) {
        if (skipDraw) {
          basePaths.forEach((p) => {
            gsap.set(p, { clearProps: "strokeDasharray,strokeDashoffset" });
          });
          if (!reduceMotion) startPulseLoops();
          return;
        }

        basePaths.forEach((p) => {
          const len = pathLen(p);
          if (!len) return;
          p.style.strokeDasharray = String(len);
          p.style.strokeDashoffset = String(len);
        });

        const draw = eager ? 0.95 : 2.75;
        const stagger = eager ? 0.05 : 0.18;

        const tl = gsap.timeline({
          onComplete: () => {
            basePaths.forEach((p) => {
              p.style.strokeDasharray = "";
              p.style.strokeDashoffset = "";
            });
            startPulseLoops();
          },
        });

        basePaths.forEach((p, i) => {
          const len = pathLen(p);
          if (!len) return;
          tl.to(
            p,
            { strokeDashoffset: 0, duration: draw, ease: "power2.inOut" },
            i * stagger,
          );
        });
      }

      function runOnce() {
        if (started) return;
        started = true;
        drawLinesThenLoop(instant);
      }

      ScrollTrigger.create({
        trigger: root,
        start: "top 85%",
        once: true,
        onEnter: runOnce,
      });

      if (root.getBoundingClientRect().top < window.innerHeight * 0.85) {
        runOnce();
      }
    }, root);

    return () => ctx.revert();
  }, [reduceMotion, eager]);

  return (
    <section
      id="cta"
      ref={rootRef}
      className={`cta-box ${styles.section}${eager ? " cta-box--eager" : ""}`}
      aria-labelledby={`${uid}-title`}
      data-header-theme="light"
    >
      <div className={styles.shell}>
        <div className={styles.intro}>
          <div className={styles.kicker} data-home-reveal="copy">
            <div className="tag-txt">
              <span className="cube-tag" aria-hidden="true" />
              <span><T>{"ας ξεκινήσουμε"}</T></span>
            </div>
          </div>

          <div className={styles.heading}>
            <h2 id={`${uid}-title`} className={styles.title} data-home-reveal="heading" data-reveal-delay="80"><T>Επικοινωνήστε</T><br /><T>{"με το ΝΝΚ Σούδας"}</T></h2>
          </div>
        </div>

        <div className={styles.connection}>
          <section className={styles.formPanel} aria-labelledby={`${uid}-form-title`}>
            <div className={styles.formHeading}><h3 id={`${uid}-form-title`}><T>Φόρμα επικοινωνίας</T></h3></div>
            <ContactMessageForm purposeLayout="dropdown" />
          </section>
          <div className={styles.afterword}>
            <p className={styles.lead}><T>{"Ενιαία υγειονομική κάλυψη για τους δικαιούχους στη Σούδα και την Κρήτη. Από τα εξωτερικά ιατρεία έως την υπερβαρική, με σαφή ροή από το ραντεβού έως την περίθαλψη."}</T></p>
            <address className={styles.contactDetails}>
              <CmsLink href={`mailto:${HOSPITAL.email}`}>{HOSPITAL.email}</CmsLink>
              <div><span><T>Γραμματεία</T></span><CmsLink href={formatPhoneHref(HOSPITAL.phones.secretariat)}>{HOSPITAL.phones.secretariat}</CmsLink></div>
              <div><span><T>Επείγοντα</T></span><CmsLink href={formatPhoneHref(HOSPITAL.phones.emergency[0])}>{HOSPITAL.phones.emergency[0]}</CmsLink></div>
              <p><T>{HOSPITAL.secretariatHours}</T></p>
            </address>
          </div>
        </div>

        <div className={`cta-lines ${styles.signals}`} aria-hidden="true">
          <svg
            className="cta-lines-svg"
            xmlns="http://www.w3.org/2000/svg"
            viewBox={CTA_ECG_VIEWBOX}
            fill="none"
            preserveAspectRatio="xMidYMid meet"
          >
            <defs>
              <linearGradient
                id={`${uid}-paint0`}
                x1="3.06343"
                y1="883"
                x2="1922"
                y2="883.001"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#044AB3" stopOpacity="0" />
                <stop offset="0.5" stopColor="#044AB3" />
                <stop offset="1" stopColor="#044AB3" stopOpacity="0" />
              </linearGradient>
              <linearGradient
                id={`${uid}-paint1`}
                x1="-16.9366"
                y1="903"
                x2="1902"
                y2="903.001"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#044AB3" stopOpacity="0" />
                <stop offset="0.5" stopColor="#044AB3" />
                <stop offset="1" stopColor="#044AB3" stopOpacity="0" />
              </linearGradient>
              <linearGradient
                id={`${uid}-paint2`}
                x1="1917"
                y1="563.863"
                x2="4.49983"
                y2="563.862"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#044AB3" stopOpacity="0" />
                <stop offset="0.5" stopColor="#044AB3" />
                <stop offset="1" stopColor="#044AB3" stopOpacity="0" />
              </linearGradient>
              <linearGradient
                id={`${uid}-paint3`}
                x1="1937"
                y1="583.863"
                x2="24.4998"
                y2="583.862"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#044AB3" stopOpacity="0" />
                <stop offset="0.5" stopColor="#044AB3" />
                <stop offset="1" stopColor="#044AB3" stopOpacity="0" />
              </linearGradient>
              <clipPath id={`${uid}-clip`}>
                <rect width="1920" height="1190" />
              </clipPath>
            </defs>

            <g className="cta-base-group" clipPath={`url(#${uid}-clip)`}>
              {CTA_ECG_PATHS.map((d, i) => (
                <path
                  key={`base-${i}`}
                  className="cta-base"
                  d={d}
                  stroke={`url(#${uid}-paint${i})`}
                  strokeWidth={1}
                  strokeOpacity={i % 2 === 1 ? 0.35 : 1}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              ))}
            </g>

            <g className="cta-pulse-group" clipPath={`url(#${uid}-clip)`}>
              {CTA_ECG_PATHS.map((d, i) => (
                <path
                  key={`pulse-${i}`}
                  className="cta-pulse-path"
                  d={d}
                  stroke="#044AB3"
                  strokeWidth={1}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeOpacity={i % 2 === 1 ? 0.9 : 1}
                  fill="none"
                  opacity={0}
                />
              ))}
            </g>

          </svg>
        </div>

      </div>
    </section>
  );
}
