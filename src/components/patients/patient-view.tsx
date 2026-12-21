import { LocalizedLink as CmsLink } from "@/components/i18n/localized";
import { PATIENT_SERVICES } from "@/lib/constants";
import type { ReactNode } from "react";
import { ArrowUpRight, HeartPulse, ShieldCheck, MapPin, MessageCircle, Phone } from "lucide-react";
import { Text as T } from "@/components/i18n/locale-provider";
import { Localized, LocalizedLink as Link } from "@/components/i18n/localized";
import { buttonVariants, CtaLink } from "@/components/ui/button";
import { PATIENT_PAGES, type InfoPageContent, type InfoSection } from "@/lib/content/patient-pages";
import type { MenuNode } from "@/lib/content/site-map";
import { PatientShader } from "./patient-shader";
import { PatientMotion } from "./patient-motion";
import { PatientContactRows, PatientDirectory } from "./patient-directory";
import { PatientInfoSlider } from "./patient-info-slider";
import { PatientMap } from "./patient-map";
import styles from "./patient-pages.module.css";

function PatientAction({ href, label }: { href: string; label: string }) {
  if (href.startsWith("http")) return <CmsLink href={href} target="_blank" rel="noopener noreferrer" className={`${buttonVariants({ variant: "default", size: "lg" })} gap-4 py-1.5 pl-5 pr-1.5`}>
    <span><T>{label}</T></span><span className="grid size-10 place-items-center rounded-[2px] bg-black/15"><ArrowUpRight size={16} aria-hidden="true" /></span>
  </CmsLink>;
  return <CtaLink href={href} variant="default" size="lg"><T>{label}</T></CtaLink>;
}

function pageIdentity(content: InfoPageContent) {
  return Object.entries(PATIENT_PAGES).find(([, value]) => value.title === content.title)?.[0] ?? "overview";
}

function HeroMark({ kind }: { kind: string }) {
  const Icon = kind === "rights" || kind === "eligibility" ? ShieldCheck
    : kind === "access" || kind === "wayfinding" ? MapPin
      : kind === "phones" || kind === "secretariat" ? Phone
        : /questionnaire|thanks|complaints/i.test(kind) ? MessageCircle : HeartPulse;
  return <div className={styles.heroMark} aria-hidden="true">
    <div className={styles.markRing} /><div className={styles.markRingInner} />
    <Icon strokeWidth={.45} />
  </div>;
}

function PatientSection({ section, kind, index, id }: { section: InfoSection; kind: string; index: number; id: string }) {
  const dark = kind === "rights" && index === 0 || kind === "admission" && index === 1;
  const slides = section.steps?.map(body => ({ body })) ?? section.bullets?.map(body => ({ body })) ?? section.cards ?? section.chips?.map(title => ({ title }));
  const wide = Boolean(slides);
  const map = kind === "access" && index === 2;
  const visitingHours = section.body?.join(" ").match(/17:00–19:00/)?.[0];
  return <section id={id} className={`${styles.section} ${wide ? styles.wideSection : ""} ${dark ? styles.darkSection : ""} ${map ? styles.mapSection : ""} ${!wide && !dark && index % 3 === 1 ? styles.paperSection : ""}`} data-patient-reveal>
    <div className={styles.sectionHeading}>
      <h2><T>{section.title}</T></h2>
    </div>
    <div className={styles.sectionBody}>
      {visitingHours ? <p className={styles.visitingHours} aria-hidden="true">{visitingHours}</p> : null}
      {section.body?.map(paragraph => <p key={paragraph}><T>{paragraph}</T></p>)}
      {slides ? <PatientInfoSlider items={slides} title={section.title} ordered={Boolean(section.steps)} /> : null}
      {section.rows ? <PatientContactRows rows={section.rows} /> : null}
      {section.note ? <p className={styles.note}><T>{section.note}</T></p> : null}
    </div>
    {map ? <PatientMap /> : null}
  </section>;
}

function QuestionnaireChoices({ content, id }: { content: InfoPageContent; id: string }) {
  return <section id={id} className={styles.questionnaireChoices} data-patient-reveal>
    <h2><T>{content.sections[0].title}</T></h2>
    <div>{content.sections[0].cards?.map((card, index) => <Link href={content.links![index].href} key={card.title} className={styles.questionnaireChoice}>
      <MessageCircle strokeWidth={.8} aria-hidden="true" /><h3><T>{card.title}</T></h3><p><T>{card.body}</T></p>
      <span className={styles.choiceAction}><T>{"Συμπληρώστε το ερωτηματολόγιο"}</T><ArrowUpRight size={23} aria-hidden="true" /></span>
    </Link>)}</div>
  </section>;
}

const OVERVIEW_GROUPS = [
  { title: "Πριν την επίσκεψη", slugs: ["exoterika-iatreia", "dikaiouchoi", "prosvasi", "tilefonikos-katalogos", "kentriki-grammateia"] },
  { title: "Στο νοσοκομείο", slugs: ["eisagogi", "odigies", "lista-cheirourgeiou", "chrisimes-plirofories"] },
  { title: "Η δική σας φωνή", slugs: ["dikaiomata", "erotimatologia", "efcharistia", "parapona"] },
];

function Overview({ page }: { page: MenuNode }) {
  return <div className={styles.overview}>{OVERVIEW_GROUPS.map(group => <section key={group.title} data-patient-reveal>
    <h2><T>{group.title}</T></h2><ul>{page.children.filter(child => group.slugs.includes(child.slug)).map(child => <li key={child.url}>
      <Link href={child.url}><span><T>{child.title}</T></span><ArrowUpRight size={23} aria-hidden="true" /></Link>
      {child.children.length ? <ul>{child.children.map(nested => <li key={nested.url}><Link href={nested.url}><T>{nested.title}</T><ArrowUpRight size={18} aria-hidden="true" /></Link></li>)}</ul> : null}
    </li>)}</ul>
  </section>)}</div>;
}

export function PatientView({ content, children, className = "", overview }: { content: InfoPageContent; children?: ReactNode; className?: string; overview?: MenuNode }) {
  const kind = pageIdentity(content);
  const isForm = Boolean(children);
  if (isForm) return <PatientMotion key={content.title} className={`${styles.page} patient-form-page ${className}`}>
    <section className={styles.focusedFormStage}>
      <PatientShader seed={4} />
      <div id="patient-form" className={`${styles.formSheet} ${styles.focusedForm}`}>
        <header className={styles.formTitle}><h1><T>{content.title}</T></h1><p><T>{content.lead[0]}</T></p></header>
        {children}
      </div>
    </section>
  </PatientMotion>;
  const ids = content.sections.map((section, index) => kind === "outpatient" && section.chips ? "op-clinics-heading" : `patient-${kind}-${index}`);
  const seed = ["rights", "eligibility", "access", "wayfinding"].includes(kind) ? 2 : /questionnaire|thanks|complaints/i.test(kind) ? 4 : 0;
  return <PatientMotion key={content.title} className={`${styles.page} ${className}`}>
    <header className={styles.hero}>
      <PatientShader seed={seed} /><HeroMark kind={kind} />
      <div className={styles.heroInner}>
        <Localized as="nav" className={styles.breadcrumb} aria-label="Διαδρομή">
          <Link href="/"><T>{"Αρχική"}</T></Link><span aria-hidden="true">/</span>
          {overview ? <span><T>{"Για τον ασθενή-ΛΥΥ"}</T></span> : <Link href="/p/asthenis"><T>{"Για τον ασθενή-ΛΥΥ"}</T></Link>}
        </Localized>
        <h1 className={content.title.length > 34 ? styles.longTitle : undefined}><T>{content.title}</T></h1>
        <div className={styles.heroDeck}>
          <div className={styles.lead}>{content.lead.map(paragraph => <p key={paragraph}><T>{paragraph}</T></p>)}</div>
          <div className={styles.heroActions}>
            {kind === "outpatient" ? <CtaLink href={PATIENT_SERVICES.home} variant="default" size="lg"><T>{"Κλείσιμο ραντεβού"}</T></CtaLink> : null}
          </div>
        </div>
      </div>
    </header>

    {content.sections.length > 1 ? <div className={styles.indexWrap}><Localized as="nav" className={styles.sectionIndex} aria-label="Σε αυτή τη σελίδα" data-patient-index>
      {content.sections.map((section, index) => <Link key={section.title} href={`#${ids[index]}`}><T>{section.title}</T></Link>)}
    </Localized></div> : null}

    <div className={styles.content}>
      {overview ? <Overview page={overview} /> : kind === "phones" ? <PatientDirectory sections={content.sections} ids={ids} />
        : kind === "questionnaires" ? <QuestionnaireChoices content={content} id={ids[0]} />
          : content.sections.map((section, index) => <PatientSection key={section.title} section={section} kind={kind} index={index} id={ids[index]} />)}

      {content.links?.length && kind !== "questionnaires" ? <Localized as="nav" className={styles.related} aria-label="Σχετικές πληροφορίες" data-patient-reveal>
        <p><T>{"Μπορεί να σας φανεί χρήσιμο"}</T></p><div>{content.links.map(link => <PatientAction key={link.href} href={link.href} label={link.label} />)}</div>
      </Localized> : null}
    </div>
  </PatientMotion>;
}

export function PatientOverview({ page }: { page: MenuNode }) {
  return <PatientView overview={page} content={{ eyebrow: "Για τον ασθενή", title: page.title, lead: page.body, sections: [] }} />;
}
