import { LocalizedLink as CmsLink } from "@/components/i18n/localized";
import { PATIENT_SERVICES } from "@/lib/constants";
import { ArrowLeft, ArrowUpRight, MapPin, Phone, CalendarDays } from "lucide-react";
import { Text as T } from "@/components/i18n/locale-provider";
import { LocalizedLink as Link } from "@/components/i18n/localized";
import { HospitalContent } from "@/components/content/hospital-content";
import type { InfoPageContent } from "@/lib/content/patient-pages";
import type { DepartmentWithDoctors } from "@/types/database";
import { formatPhoneHref } from "@/lib/utils";
import { DepartmentPhotograph } from "./department-photograph";
import styles from "./organization-blueprint.module.css";

export function HyperbaricBlueprint({ department, content }: { department: DepartmentWithDoctors; content?: InfoPageContent }) {
  const doctors = department.doctors.filter(doctor => doctor.is_published);
  return (
    <article className={styles.blueprint}>
      <div className={styles.wrap}>
        <Link href="/departments" className={styles.back}><ArrowLeft size={18} aria-hidden="true" /><T>{"Ιατρική Υπηρεσία / Κλινικές και τμήματα"}</T></Link>
        <header className={styles.clinicHero}>
          <div>
            <p className={styles.eyebrow}><span /><T>{"Παθολογικός τομέας"}</T></p>
            <h1 className={styles.clinicTitle}><T>{"Καταδυτική"}</T><br /><span><T>{"& Υπερβαρική"}</T></span><br /><T>{"Ιατρική."}</T></h1>
            <p className={styles.clinicLead}><T>{department.description}</T></p>
            <div className={styles.clinicActions}>
              {department.is_bookable && <Link href={PATIENT_SERVICES.home} className={styles.action}><T>{"Κλείσιμο ραντεβού"}</T><ArrowUpRight size={22} aria-hidden="true" /></Link>}
              <CmsLink href="#clinic-information" className={styles.textLink}><T>{"Πληροφορίες τμήματος"}</T><ArrowUpRight size={20} aria-hidden="true" /></CmsLink>
            </div>
          </div>
          <div className={styles.chamber}>
            <div className={styles.boardHeading}><span><T>{"Καταδυτική & Υπερβαρική Ιατρική"}</T></span><span>ΝΝΚ / 03</span></div>
            <div className={styles.clinicPhotograph}><DepartmentPhotograph slug={department.slug} /></div>
          </div>
        </header>

        <dl className={styles.clinicFacts}>
          {department.location_floor && <div><dt><MapPin size={18} aria-hidden="true" /><T>{"Θα μας βρείτε"}</T></dt><dd><T>{department.location_floor}</T></dd></div>}
          {department.phone && <div><dt><Phone size={18} aria-hidden="true" /><T>{"Επικοινωνία τμήματος"}</T></dt><dd><CmsLink href={formatPhoneHref(department.phone)}>{department.phone}</CmsLink></dd></div>}
          <div><dt><CalendarDays size={18} aria-hidden="true" /><T>{"Καταδυτικά περιστατικά"}</T></dt><dd>24/7</dd></div>
        </dl>

        <div className={styles.clinicBody} id="clinic-information">
          <aside className={styles.clinicNav}><p className={styles.eyebrow}><T>{"Στην υπηρεσία σας"}</T></p><CmsLink href="#clinic-mission"><T>{"Το τμήμα"}</T><ArrowUpRight size={18} aria-hidden="true" /></CmsLink><CmsLink href="#clinic-team"><T>{"Ιατρικό προσωπικό"}</T><ArrowUpRight size={18} aria-hidden="true" /></CmsLink><Link href="/departments"><T>{"Όλες οι κλινικές"}</T><ArrowUpRight size={18} aria-hidden="true" /></Link></aside>
          <div className={styles.clinicReading}>
            <section id="clinic-mission">
              <p className={styles.eyebrow}><T>{"Αποστολή & λειτουργία"}</T></p>
              <h2><T>{"Εξειδικευμένη φροντίδα."}</T><br /><T>{"Σταθερή ετοιμότητα."}</T></h2>
              {(content?.lead ?? [department.description]).map(paragraph => <p key={paragraph}><T>{paragraph}</T></p>)}
              {department.visiting_notes && <div className={styles.clinicNote}><span aria-hidden="true">+</span><p><T>{department.visiting_notes}</T></p></div>}
            </section>
            {content && <HospitalContent content={content} />}
            <section id="clinic-team" className={styles.clinicTeam}>
              <p className={styles.eyebrow}><T>{"Οι άνθρωποι του τμήματος"}</T></p>
              <h2><T>{"Ιατρικό προσωπικό"}</T></h2>
              {doctors.length ? <ul>{doctors.map(doctor => <li key={doctor.id}><h3><T>{doctor.full_name}</T></h3><p><T>{[doctor.rank_title, doctor.specialty].filter(Boolean).join(" · ")}</T></p>{doctor.bio && <p><T>{doctor.bio}</T></p>}</li>)}</ul> : <p><T>{"Το δημόσιο μητρώο ιατρών για αυτή την κλινική ενημερώνεται. Για ραντεβού καλέστε 28210 82628."}</T></p>}
            </section>
            {content?.links?.length ? <div className={styles.clinicActions}>{content.links.map(link => <Link key={link.href} href={link.href} className={styles.textLink}><T>{link.label}</T><ArrowUpRight size={18} aria-hidden="true" /></Link>)}</div> : null}
          </div>
        </div>
        <div className={styles.nextSection}><span><T>{"Χρειάζεστε περισσότερες πληροφορίες;"}</T></span><Link href="/contact"><T>{"Επικοινωνία"}</T><ArrowUpRight size={20} aria-hidden="true" /></Link></div>
      </div>
    </article>
  );
}
