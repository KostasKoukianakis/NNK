import { LocalizedLink as CmsLink } from "@/components/i18n/localized";
import { Text as T } from "@/components/i18n/locale-provider";
import { Localized } from "@/components/i18n/localized";
import type { InfoPageContent, InfoSection } from "@/lib/content/patient-pages";
import { formatPhoneHref } from "@/lib/utils";
import styles from "./service-pages.module.css";

function TextLine({ text }: { text: string }) {
  return <T>{text}</T>;
}

export function ServiceProse({ paragraphs }: { paragraphs: string[] }) {
  return <div className={styles.prose}>{paragraphs.map((text, index) => {
    const subheading = text.length < 95 && index > 0 && !/[.!;,:·]$/.test(text.trim()) && !/^(Το |Η |Οι |Την |Τη |Τον |Τα |Από |Στο |Με |Για )/.test(text);
    return subheading ? <h3 key={`${index}-${text}`}><T>{text}</T></h3> : <p key={`${index}-${text}`}><TextLine text={text} /></p>;
  })}</div>;
}

export function ServiceSectionContent({ section }: { section: InfoSection }) {
  return <>
    {section.body?.length ? <ServiceProse paragraphs={section.body} /> : null}
    {section.bullets?.length ? <ul className={styles.bulletList}>{section.bullets.map((text, index) => (
      <li key={`${index}-${text}`}><TextLine text={text.replace(/^\s*(?:[α-ω]\.\s+|[-*]\s*)/, "")} /></li>
    ))}</ul> : null}
    {section.steps?.length ? <ol className={styles.bulletList}>{section.steps.map(text => <li key={text}><T>{text}</T></li>)}</ol> : null}
    {section.cards?.map(card => <div key={card.title} className={styles.prose}><h3><T>{card.title}</T></h3><p><T>{card.body}</T></p></div>)}
    {section.chips?.length ? <ul className={styles.bulletList}>{section.chips.map(chip => <li key={chip}><T>{chip}</T></li>)}</ul> : null}
    {section.rows?.length ? <dl className={styles.infoRows}>{section.rows.map(row => <div key={row.label}>
      <dt><T>{row.label}</T></dt>
      <dd>{row.href || row.phone ? <CmsLink href={row.href ?? formatPhoneHref(row.phone!)}><T>{row.value}</T></CmsLink> : <T>{row.value}</T>}</dd>
    </div>)}</dl> : null}
    {section.note && <p className={styles.note}><T>{section.note}</T></p>}
  </>;
}

export function ServiceIndex({ sections, prefix = "service" }: { sections: InfoSection[]; prefix?: string }) {
  return <aside className={styles.index} data-org-index>
    <p className={styles.label}><T>Σε αυτή τη σελίδα</T></p>
    <Localized as="nav" aria-label="Σε αυτή τη σελίδα">{sections.map((section, index) => (
      <CmsLink key={`${index}-${section.title}`} href={`#${prefix}-${index}`}><T>{section.title}</T></CmsLink>
    ))}</Localized>
  </aside>;
}

export function ServiceChapters({ content, prefix = "service" }: { content: InfoPageContent; prefix?: string }) {
  return <div className={styles.chapters}>{content.sections.map((section, index) => <section key={`${index}-${section.title}`} id={`${prefix}-${index}`} className={styles.section} aria-labelledby={`${prefix}-${index}-title`}>
    <div data-org-reveal>
      <h2 id={`${prefix}-${index}-title`}><T>{section.title}</T></h2>
      <ServiceSectionContent section={section} />
    </div>
  </section>)}</div>;
}
