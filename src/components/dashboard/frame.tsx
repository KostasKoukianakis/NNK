"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Activity, ArrowUpRight, CalendarDays, ChevronDown, FileText, HeartPulse, Inbox, LogOut, Menu, Newspaper, ShieldCheck, Stethoscope, UserRound, UsersRound, X } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { logout } from "@/lib/actions/auth";
import { ROLE_LABELS } from "@/lib/auth/roles";
import type { UserRole } from "@/types/database";
import { DashboardNavLink } from "./nav-link";
import { DashboardBackdrop } from "./backdrop";
import { DashboardArtworkContext } from "./artwork";
import styles from "./dashboard.module.css";

const mobileQuery = "(max-width: 999px)";
function subscribeMobile(callback: () => void) {
  const query = window.matchMedia(mobileQuery);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}
const mobileSnapshot = () => window.matchMedia(mobileQuery).matches;
const serverSnapshot = () => false;

export function DashboardFrame({ account, demo, artwork, children }: {
  account: { name: string; role: UserRole };
  demo: boolean;
  artwork: { heart: boolean; figure: boolean };
  children: ReactNode;
}) {
  const pathname = usePathname();
  const patient = account.role === "patient";
  const links = patient ? [
    ["/portal", "Επισκόπηση", Activity], ["/portal/book", "Νέο ραντεβού", CalendarDays],
    ["/portal/appointments", "Τα ραντεβού μου", CalendarDays], ["/portal/history", "Ιστορικό επισκέψεων", HeartPulse], ["/portal/results", "Αποτελέσματα", FileText],
  ] as const : [
    ...(account.role === "admin" ? [["/admin", "Επισκόπηση", Activity], ["/admin/submissions", "Υποβολές φορμών", Inbox], ["/admin/announcements", "Ανακοινώσεις", Newspaper], ["/admin/users", "Λογαριασμοί προσωπικού", UsersRound]] as const : [["/admin/profile", "Το προφίλ μου", Stethoscope]] as const),
  ] as const;
  const isMobile = useSyncExternalStore(subscribeMobile, mobileSnapshot, serverSnapshot);
  const [menuState, setMenuState] = useState({ path: pathname, open: false });
  if (menuState.path !== pathname || (menuState.open && !isMobile)) {
    setMenuState({ path: pathname, open: false });
  }
  const mobileOpen = menuState.path === pathname && menuState.open && isMobile;
  const toggle = useRef<HTMLButtonElement>(null);
  const accountMenu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      const menu = accountMenu.current;
      if (menu?.open && event.target instanceof Node && !menu.contains(event.target)) menu.open = false;
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    toggle.current?.focus();
    const bodyOverflow = document.body.style.overflow;
    const rootOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = bodyOverflow;
      document.documentElement.style.overflow = rootOverflow;
    };
  }, [mobileOpen]);

  return <DashboardArtworkContext.Provider value={artwork}>
    <div className={`${styles.app} dashboard-app`} data-mobile-open={mobileOpen} onKeyDown={event => {
      if (event.key !== "Escape") return;
      if (accountMenu.current?.open) {
        accountMenu.current.open = false;
        accountMenu.current.querySelector("summary")?.focus();
      } else if (mobileOpen) {
        setMenuState({ path: pathname, open: false });
        toggle.current?.focus();
      }
    }}>
      <DashboardBackdrop />
      <a className={styles.skip} href="#main-content" inert={mobileOpen}>Μετάβαση στο περιεχόμενο</a>
      <aside className={styles.sidebar} role={mobileOpen ? "dialog" : undefined} aria-modal={mobileOpen || undefined} aria-label={mobileOpen ? "Πλοήγηση λογαριασμού" : undefined} onKeyDown={event => {
        if (!mobileOpen || event.key !== "Tab") return;
        const focusable = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), summary')).filter(element => element.getClientRects().length && !element.closest("[inert]") && !Array.from(event.currentTarget.querySelectorAll("details:not([open])")).some(details => details.contains(element) && details.querySelector(":scope > summary") !== element));
        const first = focusable[0], last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }}>
        <Link href="/" className={styles.brand}>
          <Image className={styles.brandLogo} src="/media/hospital/nnk.png" alt="" width={200} height={232} sizes="43px" preload />
          <span className={styles.brandName}>ΝΝΚ<small>{patient ? "Portal δικαιούχων" : "Κέντρο διαχείρισης"}</small></span>
        </Link>
        <button ref={toggle} className={styles.mobileToggle} type="button" aria-expanded={mobileOpen} aria-controls="dashboard-menu-panel" aria-label={mobileOpen ? "Κλείσιμο πλοήγησης" : "Άνοιγμα πλοήγησης"} onClick={() => setMenuState({ path: pathname, open: !mobileOpen })}>
          {mobileOpen ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
        </button>
        <div className={styles.menuPanel} id="dashboard-menu-panel">
          <p className={styles.workspace}>{patient ? "Η δική σας φροντίδα" : "Χώρος προσωπικού"}</p>
          <nav aria-label="Καρτέλες λογαριασμού" onClick={event => {
            // Close a current-page link immediately; other links keep the menu until navigation commits.
            if ((event.target as Element).closest("a")?.getAttribute("href") === pathname) setMenuState({ path: pathname, open: false });
          }}>
            {links.map(([href, label, Icon]) => <DashboardNavLink key={href} href={href}><Icon size={19} aria-hidden="true" /><span>{label}</span></DashboardNavLink>)}
            <DashboardNavLink href="/account/security"><ShieldCheck size={19} aria-hidden="true" /><span>Ασφάλεια λογαριασμού</span></DashboardNavLink>
          </nav>
          <div className={styles.sidebarBottom}>
            <Link href="/" className={styles.publicLink}><ArrowUpRight size={18} aria-hidden="true" />Επιστροφή στον ιστότοπο</Link>
            <details ref={accountMenu} className={styles.accountMenu} onBlur={event => {
              if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
            }}>
              <summary><UserRound size={19} aria-hidden="true" /><span>Ο λογαριασμός μου<small>{ROLE_LABELS[account.role]}</small></span><ChevronDown size={16} aria-hidden="true" /></summary>
              <div className={styles.accountPanel}>
                <p>{account.name}</p>
                <Link href="/account/security"><ShieldCheck size={17} aria-hidden="true" />Ασφάλεια και κωδικός</Link>
                <form action={logout}><button type="submit"><LogOut size={17} aria-hidden="true" />Αποσύνδεση</button></form>
              </div>
            </details>
          </div>
        </div>
      </aside>
      <div className={styles.body} inert={mobileOpen}>
        <header className={styles.toolbar}><span>{account.name}</span><Link href="/account/security" className={styles.avatar} aria-label="Ασφάλεια λογαριασμού"><UserRound size={21} aria-hidden="true" /></Link></header>
        {demo && <div className={styles.demoNotice}><ShieldCheck size={16} aria-hidden="true" /><strong>Δοκιμαστική παρουσίαση</strong><span>Εικονικά στοιχεία. Οι ενέργειες αποθηκεύονται στη δοκιμαστική βάση.</span></div>}
        <main id="main-content" tabIndex={-1} className={styles.content}>{children}</main>
      </div>
    </div>
  </DashboardArtworkContext.Provider>;
}
