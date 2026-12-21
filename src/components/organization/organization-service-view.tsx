import { LocalizedLink as CmsLink } from "@/components/i18n/localized";
import { PATIENT_SERVICES } from "@/lib/constants";
import { Text as T } from "@/components/i18n/locale-provider";
import { Localized, LocalizedLink as Link, LocalizedImage as Image } from "@/components/i18n/localized";
import { CtaLink } from "@/components/ui/button";
import { PyeHero, PyeOpening, PyeSectionNav } from "@/components/content/pye-hero";
import { PyeBlueSection } from "@/components/content/pye-blue-section";
import editorialStyles from "@/components/content/pye.module.css";
import type { InfoPageContent } from "@/lib/content/patient-pages";
import { MENU, type MenuNode } from "@/lib/content/site-map";
import { HOSPITAL } from "@/lib/constants";
import { formatPhoneHref } from "@/lib/utils";
import { OrganizationMotion } from "./organization-motion";
import { ServiceParticleArt } from "./service-particle-art";
import { SERVICE_DESIGNS } from "./service-design";
import { ServiceChapters, ServiceIndex, ServiceSectionContent } from "./service-content";
import styles from "./service-pages.module.css";

export function OrganizationBreadcrumb({ parent, current }: { parent?: { href: string; label: string }; current: string }) {
  return <Localized as="nav" className={styles.breadcrumb} aria-label="Διαδρομή">
    <Link href="/"><T>Αρχική</T></Link><span aria-hidden="true">/</span>
    <Link href="/organization"><T>Οργάνωση</T></Link>
    {parent && <><span aria-hidden="true">/</span><Link href={parent.href}><T>{parent.label}</T></Link></>}
    <span aria-hidden="true">/</span><span><T>{current}</T></span>
  </Localized>;
}

export function ServiceContact({ phone, bookable }: { phone?: string | null; bookable?: boolean; department?: string }) {
  return <section className={styles.contact} data-org-reveal aria-labelledby="service-contact-title">
    <div><h2 id="service-contact-title"><T>{bookable ? "Προγραμματίστε την επίσκεψή σας." : "Είμαστε εδώ για να σας κατευθύνουμε."}</T></h2>
      <p><T>{bookable ? "Κλείστε το ραντεβού σας ή επικοινωνήστε με το νοσοκομείο για περισσότερες πληροφορίες." : "Για πληροφορίες και καθοδήγηση, επικοινωνήστε με την αρμόδια υπηρεσία ή τη γραμματεία του νοσοκομείου."}</T></p>
    </div>
    <div>
      <CmsLink className={styles.contactPhone} href={formatPhoneHref(phone ?? HOSPITAL.phones.secretariat)}>{phone ?? HOSPITAL.phones.secretariat}</CmsLink>
      <CtaLink href={bookable ? PATIENT_SERVICES.home : "/contact"} variant="default" size="lg"><T>{bookable ? "Κλείσιμο ραντεβού" : "Φόρμα επικοινωνίας"}</T></CtaLink>
    </div>
  </section>;
}

export function RelatedServicePages({ links }: { links: { href: string; label: string; description?: string }[] }) {
  if (!links.length) return null;
  return <section className={styles.related} aria-labelledby="service-related-title">
    <h2 id="service-related-title" data-org-reveal><T>Συνεχίστε την περιήγηση</T></h2>
    <div className={styles.relatedList}>{links.map(link => <article key={link.href} className={styles.relatedRow} data-org-reveal>
      <div><h3><T>{link.label}</T></h3>{link.description && <p><T>{link.description}</T></p>}</div>
      <CtaLink href={link.href} variant="default" size="lg"><T>Δείτε περισσότερα</T></CtaLink>
    </article>)}</div>
  </section>;
}

export function OrganizationServiceView({ page, content }: { page: MenuNode; content?: InfoPageContent }) {
  const path = page.path.join("/");
  const design = SERVICE_DESIGNS[path];
  if (!design) return null;
  const source = content ?? { eyebrow: design.label, title: page.title, lead: page.body, sections: [] };
  const isPortrait = path === "organosi/nosileftiki/diefthyntria";
  const parentNode = page.path.length > 2 ? MENU.find(node => node.slug === "organosi")?.children.find(node => node.slug === page.path[1]) : undefined;
  const children = page.children.filter(child => child.url !== page.url);
  const destinations = children.length ? children : parentNode?.children.filter(child => child.url !== page.url && child.url !== parentNode.url) ?? [];
  const links = [...destinations.map(child => ({ href: child.url, label: child.title, description: SERVICE_DESIGNS[child.path.join("/")]?.description })), ...(source.links ?? [])];
  const uniqueLinks = links.filter((link, index) => links.findIndex(candidate => candidate.href === link.href) === index);
  const contactSection = source.sections.find(section => section.rows?.some(row => row.phone));
  const phone = contactSection?.rows?.find(row => row.phone)?.phone;
  const firstSection = source.sections.length ? "#service-0" : "#service-intro";

  const { editorial } = design;
  if (editorial) {
    const chapters = source.sections.map((section, index) => ({
      section,
      id: `service-${index}`,
      label: editorial.sectionLabels?.[index] ?? section.title,
    }));
    const action = contactSection
      ? { href: `#service-${source.sections.indexOf(contactSection)}`, label: "Στοιχεία επικοινωνίας" }
      : chapters.length
        ? { href: firstSection, label: chapters[0].label }
        : uniqueLinks[0] ?? { href: "/contact", label: "Επικοινωνήστε μαζί μας" };

    return <OrganizationMotion key={path} className={`${styles.page} ${editorialStyles.page} ${styles.chapterPage}`}>
      <PyeOpening backdrop={<div className={styles.chapterArt}><ServiceParticleArt kind={design.art} /></div>} hero={
        <PyeHero
          title={source.title}
          lines={design.title}
          topics={editorial.topics}
          actionHref={action.href}
          actionLabel={action.label}
          sectionId="service-intro"
          scrollLabel="Σύνοψη"
        />
      }>
        <OrganizationBreadcrumb parent={design.parent} current={source.title} />
        <div data-org-index>
          <PyeSectionNav sections={[{ id: "service-intro", label: "Σύνοψη" }, ...chapters]} />
        </div>
        <section id="service-intro" className={`${editorialStyles.department} ${styles.chapterIntro}`} aria-labelledby="service-intro-title">
          <h2 id="service-intro-title" className={editorialStyles.sectionTitle} data-org-reveal><T>{design.description}</T></h2>
          <div className={editorialStyles.prose}>
            {source.lead.map((text, index) => <p key={`${index}-${text}`} data-org-reveal><T>{text}</T></p>)}
          </div>
        </section>
      </PyeOpening>

      {chapters.length > 0 && <PyeBlueSection>
        <div className={`${editorialStyles.wrap} ${editorialStyles.prevention}`}>
          {chapters.map(({ id, section }) => <section key={id} id={id} className={styles.chapter} aria-labelledby={`${id}-title`}>
            <h2 id={`${id}-title`} data-org-reveal><T>{section.title}</T></h2>
            <div className={styles.chapterCopy} data-org-reveal><ServiceSectionContent section={section} /></div>
          </section>)}
        </div>
      </PyeBlueSection>}

      <div className={editorialStyles.wrap}>
        <RelatedServicePages links={uniqueLinks} />
        <ServiceContact phone={phone} />
      </div>
    </OrganizationMotion>;
  }

  return <OrganizationMotion key={path} className={`${styles.page} ${isPortrait ? styles.biography : ""}`}>
    <div className={styles.wrap}>
      <OrganizationBreadcrumb parent={design.parent} current={source.title} />
      <header className={`${styles.hero} ${isPortrait ? styles.portraitHero : ""}`} data-org-hero>
        <div className={styles.heroCopy}>
          <p className={styles.label}><T>{design.label}</T></p>
          <Localized as="h1" className={styles.title} aria-label={source.title}>{design.title.map(line => <span key={line}><span><T>{line}</T></span></span>)}</Localized>
          <p className={styles.heroDescription}><T>{design.description}</T></p>
          <div className={styles.heroActions}>
            <CtaLink href={isPortrait ? "#service-0" : contactSection ? `#service-${source.sections.indexOf(contactSection)}` : firstSection} variant="default" size="lg"><T>{isPortrait ? "Η διαδρομή της" : contactSection ? "Στοιχεία επικοινωνίας" : "Γνωρίστε την υπηρεσία"}</T></CtaLink>
            {design.parent && <Link className={styles.heroTextLink} href={design.parent.href}><T>{design.parent.label}</T></Link>}
          </div>
        </div>
        {isPortrait ? <figure data-org-reveal data-org-media>
          <div className={styles.portrait}><Image src="/media/nursing/director.webp" alt="Πλοίαρχος (ΥΝ) Σπυριδούλα Νικολιδάκη ΠΝ" fill sizes="(max-width: 767px) 90vw, 42vw" preload /></div>
          <figcaption className={styles.portraitCaption}><T>Ναυτικό Νοσοκομείο Κρήτης</T></figcaption>
        </figure> : <ServiceParticleArt kind={design.art} />}
      </header>

      <section id="service-intro" className={styles.intro} aria-labelledby="service-intro-title">
        <div data-org-reveal><p className={styles.label}><T>{isPortrait ? "Η διεύθυνση" : "Η υπηρεσία"}</T></p><h2 id="service-intro-title"><T>{source.title}</T></h2></div>
        <div className={`${styles.introCopy} ${styles.prose}`} data-org-reveal>{source.lead.map((text, index) => <p key={`${index}-${text}`}><T>{text}</T></p>)}</div>
      </section>
      {source.sections.length ? <div className={styles.reading}><ServiceIndex sections={source.sections} /><ServiceChapters content={source} /></div> : null}
      {source.images?.filter(image => !isPortrait || !image.src.includes("nursing-director")).length ? <div className={styles.additionalImages}>
        {source.images.filter(image => !isPortrait || !image.src.includes("nursing-director")).map(image => <figure key={image.src} data-org-reveal><Image src={image.src} alt={image.alt} width={900} height={650} /><figcaption><T>{image.alt}</T></figcaption></figure>)}
      </div> : null}
      <RelatedServicePages links={uniqueLinks} />
      {!isPortrait && <ServiceContact phone={phone} />}
    </div>
  </OrganizationMotion>;
}

