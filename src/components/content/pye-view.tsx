import { LocalizedLink as CmsLink } from "@/components/i18n/localized";
import { Text as T } from "@/components/i18n/locale-provider";
import { CtaLink } from "@/components/ui/button";
import type { InfoPageContent } from "@/lib/content/patient-pages";
import { PyeMotion } from "./pye-motion";
import { PyeHero, PyeOpening, PyeSectionNav } from "./pye-hero";
import { PyeBlueSection } from "./pye-blue-section";
import { ParticleSilhouette, PyeParticleScene } from "./pye-particle-scene";
import styles from "./pye.module.css";

const OBJECTIVES = ["Εντοπισμός", "Αναγνώριση", "Αξιολόγηση", "Καθοδήγηση", "Αντιμετώπιση"];
const SECTIONS = [
  { id: "pye-department", label: "Το τμήμα" },
  { id: "pye-prevention", label: "Η πρόληψη στην πράξη" },
  { id: "pye-team", label: "Η ομάδα" },
];

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className={styles.sectionLabel}><T>{children}</T></p>;
}

export function PyeView({ content }: { content: InfoPageContent }) {
  const prevention = content.sections[0];
  const team = content.sections[1];
  const staff = team.body ?? [];
  const doctors = [2, 4].map(index => {
    const [name, ...qualifications] = staff[index].split(",");
    const parts = name.match(/^(Πλωτάρχης \(ΥΙ\)) (.+) (ΠΝ)$/);
    return {
      role: staff[index - 1], fullName: name, name: parts?.[2] ?? name,
      rank: parts ? `${parts[1]} ${parts[3]}` : "",
      qualifications: qualifications.join(",").trim(),
    };
  });
  return (
    <div className={`pye-page ${styles.page}`} data-header-theme="light">
      <PyeMotion />
      <PyeOpening backdrop={<><PyeParticleScene /><ParticleSilhouette /></>} hero={
        <PyeHero
          title={content.title}
          lines={["Περιοδικός", "Υγειονομικός", "Έλεγχος"]}
          topics={["Πρόληψη", "Έλεγχος", "Φροντίδα"]}
          actionHref="/contact"
          sectionId="pye-department"
          scrollLabel="Γνωρίστε το τμήμα"
        />
      }>
        <PyeSectionNav sections={SECTIONS} />

        <section id="pye-department" className={styles.department} aria-labelledby="pye-department-title">
          <div className={styles.departmentHeading} data-pye-reveal>
            <SectionLabel>Το τμήμα</SectionLabel>
            <h2 id="pye-department-title" className={styles.sectionTitle}><T>Η υγεία σας,</T><br /><span><T>σε πλήρη εικόνα.</T></span></h2>
          </div>
          <div className={styles.prose}>
            {content.lead.map(paragraph => <p key={paragraph} data-pye-reveal><T>{paragraph}</T></p>)}
          </div>
        </section>
      </PyeOpening>
      <PyeBlueSection>
        <div className={styles.wrap}>
        <section id="pye-prevention" className={styles.prevention} aria-labelledby="pye-prevention-title">
          <div className={styles.preventionHeading} data-pye-reveal>
            <SectionLabel>Η πρόληψη στην πράξη</SectionLabel>
            <h2 id="pye-prevention-title" className={styles.sectionTitle}><T>{prevention.title}</T></h2>
          </div>
          <div className={styles.preventionIntro}>
            {prevention.body?.slice(0, 2).map(paragraph => <p key={paragraph} data-pye-reveal><T>{paragraph}</T></p>)}
          </div>
          <div className={styles.objectives} data-pye-objectives data-pye-step="0">
            <p className={styles.objectivesLabel}><T>Στόχοι του ελέγχου</T></p>
            <ol className={styles.outcomes}>
              {prevention.bullets?.map((bullet, index) => (
                <li key={bullet} className={styles.outcome} data-pye-outcome data-active={index === 0}>
                  <div data-pye-reveal><h3><T>{OBJECTIVES[index]}</T></h3><p><T>{bullet}</T></p></div>
                </li>
              ))}
            </ol>
          </div>
          <div className={styles.preventionConclusion} data-pye-reveal>
            {prevention.body?.slice(2).map(paragraph => <p key={paragraph}><T>{paragraph}</T></p>)}
          </div>
        </section>
        </div>
      </PyeBlueSection>
      <div className={styles.wrap}>
        <section id="pye-team" className={styles.team} aria-labelledby="pye-team-title">
          <div className={styles.teamHeading} data-pye-reveal>
            <div><SectionLabel>Η ομάδα</SectionLabel><h2 id="pye-team-title" className={styles.sectionTitle}><T>{team.title}</T></h2></div>
            <p><T>{staff[0]}</T></p>
          </div>
          <div className={styles.staffGrid}>
            {doctors.map((doctor) => {
              return <article key={doctor.name} className={`${styles.person} ${styles.personWithoutPortrait}`} data-pye-reveal>
                <div className={styles.personHeading}><p className={styles.staffRole}><T>{doctor.role}</T></p><h3><T>{doctor.name}</T></h3></div>
                <div className={styles.staffDetail}>{doctor.rank && <p className={styles.staffRank}><T>{doctor.rank}</T></p>}<p><T>{doctor.qualifications}</T></p></div>
              </article>;
            })}
            <article className={styles.support} data-pye-reveal><p className={styles.staffRole}><T>{staff[5]}</T></p><div><p><T>{staff[6]}</T></p><p><T>{staff[7]}</T></p></div></article>
          </div>
        </section>

        <section className={styles.contact} aria-labelledby="pye-contact-title" data-pye-reveal>
          <div><p className={styles.eyebrow}><T>Είμαστε εδώ για εσάς</T></p><h2 id="pye-contact-title"><T>Θέλετε να μάθετε περισσότερα;</T></h2><p><T>Επικοινωνήστε με τη γραμματεία του νοσοκομείου.</T></p></div>
          <CtaLink href="/contact" variant="default" size="lg"><T>Επικοινωνήστε μαζί μας</T></CtaLink>
        </section>
        <p className={styles.modelCredit}>3D: Lee Perry-Smith / Infinite-Realities · <CmsLink href="/media/pye/LICENSE.txt">CC BY 3.0</CmsLink></p>
      </div>
    </div>
  );
}
