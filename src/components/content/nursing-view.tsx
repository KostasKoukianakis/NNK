import { LocalizedLink as CmsLink } from "@/components/i18n/localized";
import { Text as T } from "@/components/i18n/locale-provider";
import { LocalizedImage as Image, LocalizedLink as Link } from "@/components/i18n/localized";
import { CtaLink } from "@/components/ui/button";
import type { InfoPageContent } from "@/lib/content/patient-pages";
import { formatPhoneHref } from "@/lib/utils";
import { NursingReveals } from "./nursing-motion";
import { NursingCareScene } from "./nursing-care-scene";
import { NursingSectorArt } from "./nursing-sector-art";
import { PyeHero, PyeOpening, PyeSectionNav } from "./pye-hero";
import { PyeBlueSection } from "./pye-blue-section";
import editorial from "./pye.module.css";
import styles from "./nursing.module.css";

const BASE = "/p/organosi/nosileftiki";
const SECTIONS = [
  { id: "nursing-service", label: "Η υπηρεσία" },
  { id: "nursing-sectors", label: "Τομείς" },
  { id: "nursing-director", label: "Η διεύθυνση" },
  { id: "nursing-contact", label: "Επικοινωνία" },
];

function Label({ children }: { children: React.ReactNode }) {
  return <p className={editorial.sectionLabel}><T>{children}</T></p>;
}

export function NursingView({ content }: { content: InfoPageContent }) {
  const sectors = content.sections[0];
  const contact = content.sections[1];

  return (
    <div className={`nursing-page ${editorial.page} ${styles.page}`} data-header-theme="light">
      <NursingReveals />
      <PyeOpening backdrop={<div className={styles.heroVisual}><NursingCareScene /></div>} hero={
        <PyeHero
          title={content.title}
          lines={["Νοσηλευτική", "Υπηρεσία"]}
          topics={["Φροντίδα", "Συνεργασία", "Ασφάλεια"]}
          actionHref="#nursing-contact"
          actionLabel="Επικοινωνία με τη ΔΝΥ"
          sectionId="nursing-service"
          scrollLabel="Γνωρίστε την υπηρεσία"
        />
      }>
        <PyeSectionNav sections={SECTIONS} />
        <section id="nursing-service" className={editorial.department} aria-labelledby="nursing-service-title">
          <div className={editorial.departmentHeading} data-nursing-reveal>
            <Label>Η υπηρεσία</Label>
            <h2 id="nursing-service-title" className={editorial.sectionTitle}><T>Δίπλα στον ασθενή.</T><br /><span><T>Όλο το εικοσιτετράωρο.</T></span></h2>
          </div>
          <div className={editorial.prose}>
            <p data-nursing-reveal><T>{content.lead[0]}</T></p>
            <p data-nursing-reveal><T>{content.lead[2]}</T></p>
          </div>
        </section>
      </PyeOpening>

      <PyeBlueSection>
        <div className={editorial.wrap}>
          <section id="nursing-sectors" className={editorial.prevention} aria-labelledby="nursing-sectors-title">
            <div className={editorial.preventionHeading} data-nursing-reveal>
              <Label>Νοσηλευτική Υπηρεσία</Label>
              <h2 id="nursing-sectors-title" className={editorial.sectionTitle}><T>{sectors.title}</T></h2>
            </div>
            <ul className={styles.sectors}>
              {sectors.bullets?.map((sector, index) => (
                <li key={sector} data-nursing-sector data-nursing-reveal>
                  <NursingSectorArt sector={index} />
                  <p><T>{sector}</T></p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </PyeBlueSection>

      <div className={editorial.wrap}>
        <section id="nursing-director" className={`${editorial.team} ${styles.director}`} aria-labelledby="nursing-director-title">
          <div className={styles.portrait} data-nursing-reveal data-nursing-portrait>
            <Image src="/media/nursing/director.webp" alt="Πλοίαρχος (ΥΝ) Σπυριδούλα Νικολιδάκη ΠΝ" fill sizes="(max-width: 767px) 90vw, 42vw" />
          </div>
          <div className={styles.directorCopy} data-nursing-reveal>
            <Label>Διευθύντρια Νοσηλευτικής Υπηρεσίας</Label>
            <h2 id="nursing-director-title" className={editorial.sectionTitle}><T>Σπυριδούλα Νικολιδάκη</T></h2>
            <p className={styles.prose}><T>{content.lead[1]}</T></p>
            <CtaLink href={`${BASE}/diefthyntria`} variant="default" size="lg"><T>Γνωρίστε τη διευθύντρια</T></CtaLink>
          </div>
        </section>

        <section className={styles.explore} aria-labelledby="nursing-explore-title">
          <div data-nursing-reveal>
            <Label>Γνωρίστε την υπηρεσία</Label>
            <h2 id="nursing-explore-title" className={editorial.sectionTitle}><T>Η φροντίδα έχει αρχές.</T><br /><span><T>Και οργάνωση.</T></span></h2>
          </div>
          <div className={styles.exploreLinks}>
            <article data-nursing-reveal>
              <p><T>Οι αρχές και οι προτεραιότητες που καθοδηγούν τη νοσηλευτική φροντίδα.</T></p>
              <CtaLink href={`${BASE}/filosofia`} variant="default" size="lg"><T>Φιλοσοφία και προτεραιότητες</T></CtaLink>
            </article>
            <article data-nursing-reveal>
              <p><T>Ο συντονισμός της υπηρεσίας και οι αρμοδιότητες του προσωπικού της.</T></p>
              <CtaLink href={`${BASE}/organosi`} variant="default" size="lg"><T>Οργάνωση και αρμοδιότητες</T></CtaLink>
            </article>
          </div>
        </section>

        <section id="nursing-contact" className={`${editorial.contact} ${styles.contact}`} aria-labelledby="nursing-contact-title" data-nursing-reveal>
          <div>
            <Label>{contact.title}</Label>
            <h2 id="nursing-contact-title"><T>Μιλήστε με τη Νοσηλευτική Υπηρεσία.</T></h2>
          </div>
          <div className={styles.contactDetails}>
            {contact.body?.map(paragraph => <p key={paragraph} className={styles.prose}><T>{paragraph}</T></p>)}
            <dl className={styles.phoneRows}>
              {contact.rows?.map(row => <div key={row.label}><dt><T>{row.label}</T></dt><dd><CmsLink href={formatPhoneHref(row.phone ?? row.value)}>{row.value}</CmsLink></dd></div>)}
            </dl>
            <div className={editorial.contactLinks}>
              <CtaLink href="/contact" variant="default" size="lg"><T>Φόρμα επικοινωνίας</T></CtaLink>
              <Link className={editorial.organizationLink} href="/organization"><T>Οργάνωση</T></Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
