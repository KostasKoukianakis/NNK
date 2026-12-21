import { LocalizedLink as CmsLink } from "@/components/i18n/localized";
import { PATIENT_SERVICES } from "@/lib/constants";
import { Text as T } from "@/components/i18n/locale-provider";
import { Localized, LocalizedImage as Image, LocalizedLink as Link } from "@/components/i18n/localized";
import { CtaLink } from "@/components/ui/button";
import { ClinicImage, ClinicVisual } from "./department-photograph";
import { NursingSectorArt } from "@/components/content/nursing-sector-art";
import { getDepartmentPhotograph } from "@/lib/content/department-photography";
import { SECTOR_LABELS } from "@/lib/constants";
import type { InfoPageContent } from "@/lib/content/patient-pages";
import type { Department, DepartmentWithDoctors } from "@/types/database";
import { formatPhoneHref } from "@/lib/utils";
import { OrganizationMotion } from "./organization-motion";
import { OrganizationBreadcrumb, RelatedServicePages, ServiceContact } from "./organization-service-view";
import { ServiceChapters, ServiceIndex } from "./service-content";
import { SECTOR_DESIGNS } from "./service-design";
import styles from "./service-pages.module.css";

const HEROES: Record<string, { title: string[]; description: string }> = {
  "iatreio-ponou": { title: ["Ιατρείο Πόνου"], description: "Ανακούφιση από τον οξύ και χρόνιο πόνο." },
  fysikotherapeftirio: { title: ["Φυσικοθεραπευτήριο", "ΝΝΚ."], description: "Αποκατάσταση και κινητικότητα, με παραπομπή ιατρού." },
  aposteirosi: { title: ["Κεντρική", "Αποστείρωση."], description: "Ασφάλεια και πρόληψη των λοιμώξεων." },
  epeigonta: { title: ["Επείγοντα", "περιστατικά."], description: "Υποδοχή επειγόντων, όλο το εικοσιτετράωρο." },
  cheirourgiki: { title: ["Γενική", "Χειρουργική."], description: "Χειρουργική φροντίδα, από το εξωτερικό ιατρείο έως τη νοσηλεία." },
  orthopediki: { title: ["Ορθοπαιδική", "Κλινική."], description: "Εξειδικευμένη φροντίδα του μυοσκελετικού συστήματος." },
  orl: { title: ["ΩΡΛ", "Κλινική."], description: "Το εξωτερικό ιατρείο και η φροντίδα ΩΡΛ του ΝΝΚ." },
  ofthalmologiki: { title: ["Οφθαλμολογική", "Κλινική."], description: "Εξειδικευμένη φροντίδα για την υγεία των ματιών σας." },
  pathologiki: { title: ["Παθολογική", "Κλινική."], description: "Ιατρική αξιολόγηση, θεραπεία και παρακολούθηση." },
  kardiologiki: { title: ["Καρδιολογική", "Κλινική."], description: "Διαγνωστικός έλεγχος και καρδιολογική φροντίδα." },
  psychiatriki: { title: ["Ψυχιατρική", "Κλινική."], description: "Η ψυχική υγεία είναι μέρος της συνολικής υγείας." },
  odontiatriko: { title: ["Οδοντιατρικό", "Τμήμα."], description: "Οδοντιατρική φροντίδα για τους δικαιούχους του νοσοκομείου." },
  plastiki: { title: ["Πλαστική", "Χειρουργική."], description: "Το εξωτερικό ιατρείο πλαστικής χειρουργικής του ΝΝΚ." },
  pneumonologiko: { title: ["Πνευμονολογικό", "ιατρείο."], description: "Έλεγχος και φροντίδα του αναπνευστικού συστήματος." },
  anaisthisiologiko: { title: ["Αναισθησιολογικό", "Τμήμα."], description: "Αναισθησιολογική υποστήριξη της χειρουργικής φροντίδας." },
  cheirourgeio: { title: ["Χειρουργείο", "& αποστείρωση."], description: "Οι υποδομές που στηρίζουν τη χειρουργική φροντίδα." },
  aktinologiko: { title: ["Ακτινολογικό", "Τμήμα."], description: "Απεικονιστικός έλεγχος στο Ναυτικό Νοσοκομείο Κρήτης." },
  viopathologiko: { title: ["Βιοπαθολογικό", "Τμήμα."], description: "Εργαστηριακές εξετάσεις κατόπιν παραπομπής." },
  diaitologiko: { title: ["Διαιτολογικό", "ιατρείο."], description: "Διατροφική αξιολόγηση και εξατομικευμένη συμβουλευτική." },
  psychologia: { title: ["Τμήμα", "Ψυχολογίας."], description: "Ένας χώρος υποστήριξης, συμβουλευτικής και εμπιστοσύνης." },
};

export function ClinicView({ department, content }: { department: DepartmentWithDoctors; content?: InfoPageContent }) {
  const hero = HEROES[department.slug] ?? { title: [department.name], description: SECTOR_LABELS[department.sector] };
  const photo = getDepartmentPhotograph(department.slug);
  const source = content ?? { eyebrow: department.name, title: department.name, lead: [department.description], sections: [] };
  const lead = source.lead.filter(text => text !== department.originalDescription);
  const introduction = !department.description || lead.includes(department.description) ? lead : [department.description, ...lead];
  const doctors = department.doctors.filter(doctor => doctor.is_published);
  const hasDetails = source.sections.length > 0;
  const hasStaffSection = source.sections.some(section => /προσωπικό|στελέχωση|ιατροί|ιατρική ομάδα/iu.test(section.title));
  const extraPhotos = source.images?.filter(image => image.src !== photo?.src) ?? [];

  return <OrganizationMotion key={department.slug} className={`${styles.page} organization-clinic-page`}>
    <div className={styles.wrap}>
      <header className={`${styles.hero} ${styles.clinicHero}`} data-org-hero>
        <div className={styles.clinicBreadcrumb}><OrganizationBreadcrumb parent={{ href: "/departments", label: "Κλινικές και τμήματα" }} current={department.name} /></div>
        <div className={styles.heroCopy}>
          <p className={styles.label}><T>{SECTOR_LABELS[department.sector]}</T></p>
          <Localized as="h1" className={styles.title} aria-label={department.name}>{hero.title.map(line => <span key={line}><span><T>{line}</T></span></span>)}</Localized>
          <p className={styles.heroDescription}><T>{hero.description}</T></p>
          <div className={styles.heroActions}>
            <CtaLink href={department.is_bookable ? PATIENT_SERVICES.home : "#clinic-information"} variant="default" size="lg"><T>{department.is_bookable ? "Κλείσιμο ραντεβού" : "Πληροφορίες τμήματος"}</T></CtaLink>
            <CmsLink className={styles.heroTextLink} href="#clinic-about"><T>Γνωρίστε το τμήμα</T></CmsLink>
          </div>
        </div>
        <ClinicVisual slug={department.slug} fallback={<div className={styles.emptyPhoto} aria-hidden="true"><NursingSectorArt sector={department.sector === "surgical" ? 0 : department.sector === "laboratory" ? 2 : 1} /></div>}><figure className={styles.clinicVisual} data-org-reveal data-org-media>
          <div className={styles.clinicPhoto}><ClinicImage slug={department.slug} sizes="100vw" preload /></div>
        </figure></ClinicVisual>
      </header>

      <Localized as="section" id="clinic-information" aria-label="Πληροφορίες τμήματος" data-org-reveal>
        <dl className={styles.quickInfo}>
          <div><dt><T>Θα μας βρείτε</T></dt><dd><T>{department.location_floor ?? "Πληροφορίες από τη γραμματεία"}</T></dd></div>
          <div><dt><T>Επικοινωνία τμήματος</T></dt><dd>{department.phone ? <CmsLink href={formatPhoneHref(department.phone)}>{department.phone}</CmsLink> : <Link href="/contact"><T>Επικοινωνήστε μαζί μας</T></Link>}</dd></div>
          <div><dt><T>Ραντεβού</T></dt><dd><T>{department.is_bookable ? "Διαθέσιμο online" : department.sector === "emergency" ? "Χωρίς ραντεβού" : "Πληροφορίες από το τμήμα"}</T></dd></div>
        </dl>
      </Localized>
      <section id="clinic-about" className={`${styles.intro} ${styles.clinicIntro}`} aria-labelledby="clinic-about-title">
        <div data-org-reveal><p className={styles.label}><T>Το τμήμα</T></p><h2 id="clinic-about-title"><T>{content?.title ?? department.name}</T></h2></div>
        <div className={`${styles.introCopy} ${styles.prose}`} data-org-reveal>
          {introduction.map((text, index) => <p key={`${index}-${text}`}><T>{text}</T></p>)}
          {department.visiting_notes && <p className={styles.note}><T>{department.visiting_notes}</T></p>}
        </div>
      </section>
      {hasDetails && <div className={styles.reading}><ServiceIndex sections={source.sections} prefix="clinic" /><ServiceChapters content={source} prefix="clinic" /></div>}
      {extraPhotos.length ? <div className={styles.additionalImages}>{extraPhotos.map(image => <figure key={image.src} data-org-reveal>
        <Image src={image.src} alt={image.alt} width={900} height={650} /><figcaption><T>{image.alt}</T></figcaption>
      </figure>)}</div> : null}
      {(doctors.length > 0 || (!hasStaffSection && department.is_bookable)) && <section className={styles.team} aria-labelledby="clinic-team-title" data-org-reveal>
        <p className={styles.label}><T>Οι άνθρωποι του τμήματος</T></p><h2 id="clinic-team-title"><T>Ιατρικό προσωπικό</T></h2>
        {doctors.length ? <ul>{doctors.map(doctor => <li key={doctor.id}><h3><T>{doctor.full_name}</T></h3><p><T>{[doctor.rank_title, doctor.specialty].filter(Boolean).join(" · ")}</T></p>{doctor.bio && <p><T>{doctor.bio}</T></p>}</li>)}</ul>
          : <p><T>Το δημόσιο μητρώο ιατρών για αυτή την κλινική ενημερώνεται. Για ραντεβού καλέστε 28210 82628.</T></p>}
      </section>}
      <RelatedServicePages links={source.links ?? []} />
      <ServiceContact phone={department.phone} bookable={department.is_bookable} department={department.slug} />
    </div>
  </OrganizationMotion>;
}

export function OrganizationSectorView({ path, departments }: { path: string; departments: Department[] }) {
  const design = SECTOR_DESIGNS[path];
  if (!design) return null;
  const selected = departments.filter(department => design.slugs.includes(department.slug));
  return <OrganizationMotion key={path} className={styles.page}><div className={styles.wrap}>
    <OrganizationBreadcrumb parent={{ href: "/departments", label: "Κλινικές και τμήματα" }} current={design.title.join(" ")} />
    <header className={`${styles.hero} ${styles.sectorHero}`}>
      <p className={styles.label}><T>Ιατρική Υπηρεσία</T></p>
      <h1 className={styles.title}>{design.title.map(line => <span key={line}><span><T>{line}</T></span></span>)}</h1>
      <p className={styles.heroDescription}><T>{design.description}</T></p>
    </header>
    <div className={styles.sectorList}>{selected.map((department, index) => {
      return <article key={department.id} className={styles.sectorRow} data-org-reveal>
        <ClinicVisual slug={department.slug} fallback={<div className={styles.emptyPhoto} aria-hidden="true"><NursingSectorArt sector={department.sector === "surgical" ? 0 : 1} /></div>}><div className={styles.sectorPhoto}><ClinicImage slug={department.slug} sizes="(max-width: 767px) 90vw, 35vw" preload={index === 0} /></div>
         </ClinicVisual>
        <div><h2><T>{department.name}</T></h2><p><T>{HEROES[department.slug]?.description ?? department.description}</T></p>
          <CtaLink href={`/departments/${department.slug}`} variant="default" size="lg"><T>Γνωρίστε το τμήμα</T></CtaLink>
        </div>
      </article>;
    })}</div>
    <RelatedServicePages links={[{ href: "/departments", label: "Όλες οι κλινικές και τα τμήματα" }]} />
  </div></OrganizationMotion>;
}
