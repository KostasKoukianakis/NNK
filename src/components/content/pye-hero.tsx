import { LocalizedLink as CmsLink } from "@/components/i18n/localized";
import type { ReactNode } from "react";
import { ArrowDown } from "lucide-react";
import { Text as T } from "@/components/i18n/locale-provider";
import { Localized } from "@/components/i18n/localized";
import { CtaLink } from "@/components/ui/button";
import styles from "./pye.module.css";

type PyeHeroProps = {
  title: string;
  lines: readonly string[];
  topics: readonly string[];
  actionHref: string;
  actionLabel?: string;
  sectionId: string;
  scrollLabel: string;
};

export function PyeOpening({ hero, backdrop, children }: { hero: ReactNode; backdrop: ReactNode; children: ReactNode }) {
  return (
    <div className={styles.opening} data-pye-opening>
      <div className={styles.backdropTrack} aria-hidden="true">
        <div className={styles.backdropFrame} data-pye-backdrop>{backdrop}</div>
      </div>
      {hero}
      <div className={styles.openingForeground}>
        <div className={styles.wrap}>{children}</div>
      </div>
    </div>
  );
}

export function PyeHero({ title, lines, topics, actionHref, actionLabel = "Επικοινωνήστε μαζί μας", sectionId, scrollLabel }: PyeHeroProps) {
  return (
    <div className={styles.wrap}>
      <header className={styles.hero} data-pye-hero>
        <div className={styles.heroTopics}>
          {topics.map(topic => <span key={topic} data-pye-hero-label><T>{topic}</T></span>)}
        </div>
        <div className={styles.heroCopy} data-pye-hero-copy>
          <Localized as="h1" className={styles.title} aria-label={title}>
            {lines.map((line, index) => (
              <span key={line}><span><T>{line}</T>{index === lines.length - 1 && <span className={styles.titleDot}>.</span>}</span></span>
            ))}
          </Localized>
        </div>
        <div className={styles.heroAction} data-pye-hero-copy>
          <CtaLink href={actionHref} variant="default" size="lg" className={styles.heroCta}><T>{actionLabel}</T></CtaLink>
        </div>
        <CmsLink href={`#${sectionId}`} className={styles.scrollCue} data-pye-hero-label>
          <span><T>{scrollLabel}</T></span><ArrowDown size={18} aria-hidden="true" />
        </CmsLink>
      </header>
    </div>
  );
}

export function PyeSectionNav({ sections }: { sections: readonly { id: string; label: string }[] }) {
  return (
    <Localized as="nav" aria-label="Σε αυτή τη σελίδα" className={styles.sectionNav}>
      <span className={styles.navLabel}><T>Σε αυτή τη σελίδα</T></span>
      <div>{sections.map(({ id, label }) => <CmsLink key={id} href={`#${id}`} data-pye-section-link><T>{label}</T></CmsLink>)}</div>
    </Localized>
  );
}
