import { LocalizedLink as CmsLink } from "@/components/i18n/localized";
import { Text as T } from "@/components/i18n/locale-provider";
import { LocalizedLink as Link } from "@/components/i18n/localized";
import { CtaLink } from "@/components/ui/button";
import { HOSPITAL } from "@/lib/constants";
import type { MenuNode } from "@/lib/content/site-map";
import { formatPhoneHref } from "@/lib/utils";
import { PyeHero, PyeOpening, PyeSectionNav } from "./pye-hero";
import { PyeBlueSection } from "./pye-blue-section";
import { PyeMotion } from "./pye-motion";
import { FinanceParticleSilhouette, PyeParticleScene } from "./pye-particle-scene";
import styles from "./pye.module.css";
import { SERVICE_PAGES } from "@/lib/content/hospital-services";

const SECTIONS = [
  { id: "service-intro", label: "Η υπηρεσία" },
  { id: "finance-duties", label: "Αρμοδιότητες" },
  { id: "finance-contact", label: "Επικοινωνία" },
];

const DUTIES = [
  { title: "Προϋπολογισμός και πιστώσεις", description: SERVICE_PAGES["organosi/oikonomiki"].sections[0].body![0] },
  { title: "Έσοδα και λογιστική παρακολούθηση", description: SERVICE_PAGES["organosi/oikonomiki"].sections[1].body![0] },
  { title: "Συνεργασία και οικονομική πληροφόρηση", description: SERVICE_PAGES["organosi/oikonomiki"].sections[2].body![0] },
];

export function FinanceView({ page }: { page: MenuNode }) {
  const phone = HOSPITAL.phones.secretariat;
  return (
    <div className={`pye-page ${styles.page}`} data-header-theme="light">
      <PyeMotion />
      <PyeOpening backdrop={<><PyeParticleScene model="finance" /><FinanceParticleSilhouette /></>} hero={
        <PyeHero
          title={page.title}
          lines={["Οικονομική", "Υπηρεσία"]}
          topics={DUTIES.map(duty => duty.title)}
          actionHref="#finance-contact"
          sectionId="service-intro"
          scrollLabel="Γνωρίστε την υπηρεσία"
        />
      }>
        <PyeSectionNav sections={SECTIONS} />
        <section id="service-intro" className={styles.department} aria-labelledby="service-intro-title">
          <div className={styles.departmentHeading} data-pye-reveal>
            <p className={styles.sectionLabel}><T>Η υπηρεσία</T></p>
            <h2 id="service-intro-title" className={styles.sectionTitle}><T>Η οικονομική λειτουργία του ΝΝΚ.</T></h2>
          </div>
          <div className={styles.prose}>
            <p data-pye-reveal><T>{SERVICE_PAGES["organosi/oikonomiki"].lead[0]}</T></p>
            <h3 data-pye-reveal><T>Τμήματα της Οικονομικής Υπηρεσίας</T></h3>
            <ul>{SERVICE_PAGES["organosi/oikonomiki"].sections[3].bullets!.map(item => <li key={item} data-pye-reveal><T>{item}</T></li>)}</ul>
          </div>
        </section>
      </PyeOpening>

      <PyeBlueSection>
        <div className={styles.wrap}>
          <section id="finance-duties" className={styles.prevention} aria-labelledby="finance-duties-title">
            <div className={styles.preventionHeading} data-pye-reveal>
              <p className={styles.sectionLabel}><T>Οικονομική Υπηρεσία</T></p>
              <h2 id="finance-duties-title" className={styles.sectionTitle}><T>Αρμοδιότητες</T></h2>
            </div>
            <div className={styles.objectives} data-pye-objectives data-pye-step="0">
              <ul className={styles.outcomes}>
                {DUTIES.map(({ title, description }, index) => (
                  <li key={title} className={styles.outcome} data-pye-outcome data-active={index === 0}>
                    <div data-pye-reveal><h3><T>{title}</T></h3><p><T>{description}</T></p></div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      </PyeBlueSection>

      <div className={styles.wrap}>
        <section id="finance-contact" className={`${styles.contact} ${styles.serviceContact}`} aria-labelledby="service-contact-title" data-pye-reveal>
          <div>
            <h2 id="service-contact-title"><T>Στοιχεία επικοινωνίας</T></h2>
            {page.body.map(paragraph => <p key={paragraph}><T>{paragraph}</T></p>)}
          </div>
          <div className={styles.contactLinks}>
            <CmsLink className={styles.phoneLink} href={formatPhoneHref(phone)}>{phone}</CmsLink>
            <CtaLink href="/contact" variant="default" size="lg"><T>Φόρμα επικοινωνίας</T></CtaLink>
            <Link className={styles.organizationLink} href="/organization"><T>Οργάνωση</T></Link>
          </div>
        </section>
      </div>
    </div>
  );
}
