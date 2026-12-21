"use client";
import { LocalizedLink as CmsLink } from "@/components/i18n/localized";


import { PATIENT_SERVICES } from "@/lib/constants";
import { useCms } from "@/components/cms/provider";

import { useId, useState } from "react";
import { ChevronDown, Mail, MapPin, Phone } from "lucide-react";
import { Text as T } from "@/components/i18n/locale-provider";
import { Localized } from "@/components/i18n/localized";
import { LocalizedImage as Image, LocalizedLink as Link } from "@/components/i18n/localized";
import { HOSPITAL } from "@/lib/constants";
import { formatPhoneHref } from "@/lib/utils";
import { HospitalVideoFooter } from "./hospital-video-footer";
import styles from "./site-footer.module.css";

type FooterLink = { href: string; label: string; children?: readonly FooterLink[] };

const HOSPITAL_LINKS: readonly FooterLink[] = [
  { href: "/hospital", label: "Το νοσοκομείο" },
  { href: "/hospital#apostoli", label: "Αποστολή" },
  { href: "/organization", label: "Οργάνωση" },
];

const PATIENT_LINKS: readonly FooterLink[] = [
  {
    href: "/outpatient", label: "Εξωτερικά ιατρεία",
    children: [
      { href: "/outpatient#op-clinics-heading", label: "Πρόγραμμα ιατρείων" },
      { href: "/eligibility", label: "Δικαιούχοι" },
      { href: "/admission", label: "Εισαγωγή" },
      { href: "/guidelines", label: "Οδηγίες" },
    ],
  },
  { href: "/access", label: "Πρόσβαση" },
  { href: "/phones", label: "Τηλέφωνα" },
];

const PRIMARY_LINKS: readonly FooterLink[] = [
  { href: "/departments", label: "ΔΙΥ" },
  { href: "/announcements", label: "Ανακοινώσεις" },
  { href: "/contribution", label: "Κοινωνική προσφορά" },
  { href: "/rights", label: "Δικαιώματα" },
  { href: "/contact", label: "Επικοινωνία" },
  { href: PATIENT_SERVICES.home, label: "Ο λογαριασμός μου" },
  { href: "/login?mode=staff", label: "Σύνδεση προσωπικού" },
];

const SECONDARY_LINKS: readonly FooterLink[] = [
  { href: "/p/asthenis/lista-cheirourgeiou", label: "Λίστα χειρουργείου" },
  { href: "/departments/ypervariki", label: "Υπερβαρική" },
  { href: "/p/farmakeio", label: "Στρατιωτικό φαρμακείο" },
];

const LEGAL_LINKS: readonly FooterLink[] = [
  { href: "/p/asthenis/parapona", label: "Παράπονα και υποδείξεις" },
  { href: "/rights", label: "Δικαιώματα ασθενών" },
  { href: "/privacy", label: "Πολιτική απορρήτου" },
];

function FooterGroup({ title, links }: { title: string; links: readonly FooterLink[] }) {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <div className={styles.group}>
      <h3 className={styles.groupHeading}>
        <span className={styles.desktopTitle}><T>{title}</T></span>
        <button type="button" className={styles.groupToggle} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          <T>{title}</T><ChevronDown size={18} aria-hidden="true" />
        </button>
      </h3>
      <div id={id} className={styles.groupContent} data-open={open}>
        <ul className={styles.groupList}>
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href}><T>{link.label}</T></Link>
              {link.children && <ul className={styles.subList}>
                {link.children.map((child) => <li key={child.href}><Link href={child.href}><T>{child.label}</T></Link></li>)}
              </ul>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function SiteFooter({ showFilm = true }: { showFilm?: boolean }) {
  const { settings } = useCms();
  const year = new Date().getFullYear();

  return (
    <footer id="site-footer" className="site-footer-reveal mt-auto text-white">
      {showFilm && <HospitalVideoFooter />}
      <div id="footer-links" className={styles.wrapper}>
        <div className={styles.panel}>
          <Link href="/" className={styles.brand} aria-label={HOSPITAL.name}>
            <Image src="/media/hospital/nnk.png" alt="" width={200} height={232} sizes="100px" />
          </Link>

          <Localized as="nav" className={styles.navigation} aria-label="Υποσέλιδο">
            <FooterGroup title="Νοσοκομείο" links={HOSPITAL_LINKS} />
            <FooterGroup title="Για τον ασθενή" links={PATIENT_LINKS} />
            <ul className={styles.primaryLinks}>
              {(settings?.footer?.length ? settings.footer : PRIMARY_LINKS).map((link) => <li key={link.href}><Link href={link.href}><T>{link.label}</T></Link></li>)}
            </ul>
          </Localized>

          <Localized as="address" className={styles.contact} aria-label="Επικοινωνία με το νοσοκομείο">
            <div><h3><T>{"Email"}</T></h3><CmsLink href={`mailto:${HOSPITAL.email}`}><T>{HOSPITAL.email}</T></CmsLink></div>
            <div><h3><T>{"Ραντεβού"}</T></h3><CmsLink href={formatPhoneHref(HOSPITAL.phones.appointments[0])}><T>{HOSPITAL.phones.appointments[0]}</T></CmsLink></div>
            <div><h3><T>{"Επείγοντα"}</T></h3><CmsLink href={formatPhoneHref(HOSPITAL.phones.emergency[0])}><T>{HOSPITAL.phones.emergency[0]}</T></CmsLink></div>
            <p><T>{"Γραμματεία"}</T><br /><T>{HOSPITAL.secretariatHours}</T><br /><T>{HOSPITAL.addressLine}</T> · <T>{HOSPITAL.postalCode}</T></p>
          </Localized>

          <Localized as="nav" className={styles.quickLinks} aria-label="Γρήγορη επικοινωνία">
            <Localized as="a" href={formatPhoneHref(HOSPITAL.phones.secretariat)} aria-label="Τηλέφωνο γραμματείας"><Phone size={16} aria-hidden="true" /></Localized>
            <Localized as="a" href={`mailto:${HOSPITAL.email}`} aria-label="Email γραμματείας"><Mail size={17} aria-hidden="true" /></Localized>
            <Link href="/access" aria-label="Πρόσβαση στο νοσοκομείο"><MapPin size={17} aria-hidden="true" /></Link>
          </Localized>

          <Localized as="nav" className={styles.secondaryLinks} aria-label="Περισσότερες υπηρεσίες">
            <ul>{SECONDARY_LINKS.map((link) => <li key={link.href}><Link href={link.href}><T>{link.label}</T></Link></li>)}</ul>
          </Localized>
        </div>

        <div className={styles.underFooter}>
          <p className={styles.copyright}>{year} © <T>{HOSPITAL.shortName}</T></p>
          <Localized as="nav" className={styles.legal} aria-label="Πληροφορίες και πολιτικές ιστοτόπου">
            <ul>
              {LEGAL_LINKS.map((link) => <li key={link.href}><Link href={link.href}><T>{link.label}</T></Link></li>)}
              <li><button type="button" onClick={() => window.dispatchEvent(new Event("nnk:cookie-settings"))}><T>{"Ρυθμίσεις cookies"}</T></button></li>
            </ul>
          </Localized>
          <CmsLink className={styles.credit} href="https://www.display.tuc.gr/en/home" target="_blank" rel="noopener noreferrer">MADE BY DisplayLab</CmsLink>
        </div>
      </div>
    </footer>
  );
}
