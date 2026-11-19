"use client";

import { navigateAfterSessionChange } from "@/lib/auth-navigation";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  CalendarDays,
  ClipboardList,
  FileText,
  Home,
  LogOut,
  Newspaper,
  ShieldCheck,
  Stethoscope,
  Users,
  UserRound,
  Bell,
  Clock,
  BarChart3,
  Images,
  FileCog,
  Database,
  ArrowUpRight,
  Menu,
  X,
  Plus,
  ChevronDown,
  Mail,
} from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { PortalBackdrop } from "./portal-backdrop";
import { useContactNotices } from "./contact-alert";
import { PortalArtworkContext } from "./portal-artwork";
import {
  api,
  Field,
  roles,
  TaskForm,
  useTask,
  type SessionUser,
} from "./shared";
import "./workspace.css";
import "./portal.css";
import "./cms.css";

const staffLinks = [
  { href: "/admin", label: "Επισκόπηση", icon: Home, permission: "" },
  { href: "/admin/contact-messages", label: "Μηνύματα επικοινωνίας", icon: Mail, permission: "contact:manage" },
  {
    href: "/admin/calendar",
    label: "Ημερολόγιο",
    icon: CalendarDays,
    permission: "appointment:manage",
  },
  {
    href: "/admin/waitlist",
    label: "Λίστα αναμονής",
    icon: Clock,
    permission: "appointment:manage",
  },
  {
    href: "/admin/reports",
    label: "Αναφορές λειτουργίας",
    icon: BarChart3,
    permission: "appointment:manage",
  },
  {
    href: "/admin/appointments",
    label: "Ραντεβού",
    icon: CalendarDays,
    permission: "appointment:read",
  },
  {
    href: "/admin/patients",
    label: "Ασθενείς & αναθέσεις",
    icon: ClipboardList,
    permission: "profile:read",
  },
  {
    href: "/admin/results",
    label: "Αποτελέσματα",
    icon: FileText,
    permission: "result:read",
  },
  {
    href: "/admin/doctors",
    label: "Ιατροί & ωράρια",
    icon: Stethoscope,
    permission: "catalog:manage",
  },
  {
    href: "/admin/announcements",
    label: "Νέα & ανακοινώσεις",
    icon: Newspaper,
    permission: "content:manage",
  },
  {
    href: "/admin/accounts",
    label: "Λογαριασμοί & δικαιώματα",
    icon: Users,
    permission: "account:manage",
  },
  {
    href: "/admin/site-content",
    label: "Σελίδες & επικοινωνία",
    icon: FileCog,
    permission: "content:manage",
  },
  {
    href: "/admin/media",
    label: "Βιβλιοθήκη πολυμέσων",
    icon: Images,
    permission: "content:manage",
  },
  {
    href: "/admin/backups",
    label: "Αντίγραφα ασφαλείας",
    icon: Database,
    permission: "account:manage",
  },
  {
    href: "/admin/audit",
    label: "Καταγραφή ενεργειών",
    icon: ShieldCheck,
    permission: "audit:read",
  },
];
const patientLinks = [
  { href: "/portal", label: "Επισκόπηση", icon: Home, permission: "" },
  {
    href: "/portal/notifications",
    label: "Ειδοποιήσεις",
    icon: Bell,
    permission: "appointment:read",
  },
  {
    href: "/portal/waitlist",
    label: "Λίστα αναμονής",
    icon: Clock,
    permission: "appointment:book",
  },
  {
    href: "/portal/book",
    label: "Νέο ραντεβού",
    icon: CalendarDays,
    permission: "appointment:book",
  },
  {
    href: "/portal/appointments",
    label: "Τα ραντεβού μου",
    icon: CalendarDays,
    permission: "appointment:read",
  },
  {
    href: "/portal/history",
    label: "Ιστορικό επισκέψεων",
    icon: ClipboardList,
    permission: "appointment:read",
  },
  {
    href: "/portal/results",
    label: "Αποτελέσματα εξετάσεων",
    icon: FileText,
    permission: "result:read",
  },
  {
    href: "/portal/profile",
    label: "Το προφίλ μου",
    icon: UserRound,
    permission: "profile:read",
  },
];
const mobileQuery = "(max-width: 999px)";
function subscribeMobile(callback: () => void) {
  const query = window.matchMedia(mobileQuery);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}
export function WorkspaceShell({
  user,
  children,
  artwork = { heart: false, figure: false },
}: {
  user: SessionUser;
  children: ReactNode;
  artwork?: { heart: boolean; figure: boolean };
}) {
  const path = usePathname(),
    task = useTask(),
    client = useQueryClient();
  const patient = user.role === "patient",
    links = (patient ? patientLinks : staffLinks).filter(
      (l) => !l.permission || user.permissions.includes(l.permission),
    );
  const contactNotices = useContactNotices(!patient && user.permissions.includes("contact:manage"));
  const [mobilePath, setMobilePath] = useState<string | null>(null);
  const mobileOpen = mobilePath === path;
  const isMobile = useSyncExternalStore(subscribeMobile, () => window.matchMedia(mobileQuery).matches, () => false);
  const dialogOpen = mobileOpen && isMobile;
  const mobileToggle = useRef<HTMLButtonElement>(null);
  const accountMenu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function closeAccountMenu(event: PointerEvent) {
      const menu = accountMenu.current;
      if (menu?.open && event.target instanceof Node && !menu.contains(event.target)) menu.open = false;
    }
    document.addEventListener("pointerdown", closeAccountMenu);
    return () => document.removeEventListener("pointerdown", closeAccountMenu);
  }, []);
  useEffect(() => {
    if (!dialogOpen) return;
    mobileToggle.current?.focus();
    const bodyOverflow = document.body.style.overflow;
    const rootOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = bodyOverflow;
      document.documentElement.style.overflow = rootOverflow;
    };
  }, [dialogOpen]);
  async function logout() {
    await task.run(async () => {
      await api("/api/auth/logout", "POST", {});
      client.clear();
      navigateAfterSessionChange("/login");
    });
  }
  const passwordControl = (
          <details className="workspace-password">
            <summary>Αλλαγή προσωπικού κωδικού</summary>
            <TaskForm
              label="Αλλαγή κωδικού και νέα σύνδεση"
              onSave={async (data) => {
                await api("/api/auth/password", "POST", {
                  current_password: String(data.get("current_password")),
                  new_password: String(data.get("new_password")),
                });
                client.clear();
                navigateAfterSessionChange("/login");
              }}
            >
              <Field label="Τρέχων κωδικός">
                <input
                  required
                  type="password"
                  name="current_password"
                  autoComplete="current-password"
                />
              </Field>
              <Field label="Νέος κωδικός (τουλάχιστον 12 χαρακτήρες)">
                <input
                  required
                  minLength={12}
                  maxLength={256}
                  type="password"
                  name="new_password"
                  autoComplete="new-password"
                />
              </Field>
            </TaskForm>
          </details>
  );
  return (
    <PortalArtworkContext.Provider value={artwork}>
    <div className={`nnk-workspace nnk-glass-workspace${patient ? " nnk-patient-workspace" : ""}`} data-overview={path === "/portal" || path === "/admin" ? "true" : undefined} data-mobile-open={mobileOpen} onKeyDown={(event) => {
      if (event.key === "Escape" && accountMenu.current?.open) {
        accountMenu.current.open = false;
        accountMenu.current.querySelector("summary")?.focus();
        event.stopPropagation();
        return;
      }
      if (event.key === "Escape" && mobileOpen) {
        setMobilePath(null);
        mobileToggle.current?.focus();
      }
    }}>
      <PortalBackdrop />
      <a href="#workspace-main" className="workspace-skip" inert={dialogOpen}>
        Μετάβαση στο περιεχόμενο
      </a>
      <aside className="workspace-sidebar" role={dialogOpen ? "dialog" : undefined} aria-modal={dialogOpen || undefined} aria-label={dialogOpen ? "Πλοήγηση" : undefined} onKeyDown={(event) => {
        if (!dialogOpen || event.key !== "Tab") return;
        const closedDetails = Array.from(event.currentTarget.querySelectorAll('details:not([open])'));
        const focusable = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), summary, input:not(:disabled), select:not(:disabled), textarea:not(:disabled)')).filter((element) => element.getClientRects().length > 0 && !closedDetails.some((details) => details.contains(element) && details.querySelector(':scope > summary') !== element));
        const first = focusable[0], last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }}>
        <Link className="workspace-brand" href={patient ? "/portal" : "/admin"}>
          <span className="portal-brand-symbol" aria-hidden="true"><Plus size={25} strokeWidth={2.2} /></span>
          <span className="workspace-brand-name">ΝΝΚ<span>{patient ? "Portal δικαιούχων" : "Κέντρο διαχείρισης"}</span></span>
        </Link>
        <button ref={mobileToggle} type="button" className="portal-mobile-toggle" aria-expanded={mobileOpen} aria-controls="workspace-menu-panel" aria-label={mobileOpen ? "Κλείσιμο πλοήγησης" : "Άνοιγμα πλοήγησης"} onClick={() => setMobilePath(mobileOpen ? null : path)}>{mobileOpen ? <X size={21} /> : <Menu size={21} />}</button>
        <div id="workspace-menu-panel" className="workspace-menu-panel">
        <nav id="workspace-navigation" aria-label={patient ? "Portal" : "Διαχείριση"}>
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              prefetch={false}
              key={href}
              href={href}
              aria-current={path === href ? "page" : undefined}
              onClick={() => setMobilePath(null)}
            >
              <Icon size={19} aria-hidden="true" />
              <span>{label}</span>
              {href === "/admin/contact-messages" && Boolean(contactNotices.data?.length) && <small className="workspace-contact-count" aria-label={`${contactNotices.data!.length} μη αναγνωσμένα μηνύματα`}>{contactNotices.data!.length === 100 ? "99+" : contactNotices.data!.length}</small>}
            </Link>
          ))}
        </nav>
        <div className="workspace-identity">
          <Link className="workspace-public-link" prefetch={false} href="/" onClick={() => setMobilePath(null)}>
            <ArrowUpRight size={19} aria-hidden="true" />
            <span>Δημόσια ιστοσελίδα</span>
          </Link>
          <details ref={accountMenu} className="workspace-account" onBlur={(event) => {
            if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
          }}>
            <summary aria-label={`Ο λογαριασμός μου · ${roles[user.role]}`}><UserRound size={18} aria-hidden="true" /><span>Ο λογαριασμός μου<small>{roles[user.role]}</small></span><ChevronDown size={16} aria-hidden="true" /></summary>
            <div className="workspace-account-panel">
              {passwordControl}
              <button type="button" disabled={task.busy} onClick={logout}>
                <LogOut size={17} aria-hidden="true" />
                Αποσύνδεση
              </button>
              {task.feedback}
            </div>
          </details>
        </div>
        </div>
      </aside>
      <div className="workspace-body" inert={dialogOpen}>
        {patient && <header className="workspace-topbar">
          <div className="portal-topbar-actions"><Link className="portal-topbar-icon" href="/portal/notifications" aria-label="Ειδοποιήσεις"><Bell size={20} /></Link><Link className="portal-avatar" href="/portal/profile" aria-label="Το προφίλ μου"><UserRound size={21} /></Link></div>
        </header>}
        <main id="workspace-main" tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
    </PortalArtworkContext.Provider>
  );
}
