"use client";

import { PATIENT_SERVICES } from "@/lib/constants";
import { useCms } from "@/components/cms/provider";
import { Text as T } from "@/components/i18n/locale-provider";


import { LocalizedLink as Link } from "@/components/i18n/localized";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MENU, type MenuNode } from "@/lib/content/site-map";
import { SERVICE_DESIGNS } from "@/components/organization/service-design";
import { cn } from "@/lib/utils";
import { isRoomExperiencePath } from "@/lib/room-experience";
import { CtaLink } from "@/components/ui/button";
import { FULL_BLEED } from "@/components/ui/glass";
import { SiteMark } from "@/components/layout/site-mark";
import { LanguageSwitch } from "@/components/i18n/language-switch";
import { FullscreenMenu, type FullscreenMenuHandle } from "@/components/layout/fullscreen-menu";
import { OrganizationDropdown } from "@/components/layout/organization-dropdown";
import { Menu as MenuIcon, X } from "lucide-react";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

type MenuSlug = "organosi" | "asthenis";

type NavLink = {
  kind: "link";
  href: string;
  label: string;
  match: (path: string) => boolean;
};

type NavMenu = {
  kind: "menu";
  slug: MenuSlug;
  label: string;
  match: (path: string) => boolean;
};

const PRIMARY_NAV: Array<NavLink | NavMenu> = [
  {
    kind: "link",
    href: "/",
    label: "Αρχική",
    match: (path) => path === "/",
  },
  {
    kind: "link",
    href: "/hospital",
    label: "Νοσοκομείο",
    match: (path) =>
      path.startsWith("/about") ||
      path.startsWith("/hospital") ||
      path.startsWith("/mission") ||
      path.startsWith("/p/nosokomeio"),
  },
  {
    kind: "menu",
    slug: "organosi",
    label: "Οργάνωση",
    match: (path) =>
      path.startsWith("/organization") ||
      path.startsWith("/departments") ||
      path.startsWith("/p/organosi") ||
      path === "/p/pye" ||
      path.startsWith("/p/parartima-nnp") ||
      path.startsWith("/p/odontiatriko-kentro") ||
      path.startsWith("/p/farmakeio"),
  },
  {
    kind: "menu",
    slug: "asthenis",
    label: "Για τον ασθενή-ΛΥΥ",
    match: (path) =>
      path.startsWith("/p/asthenis") ||
      path.startsWith("/eligibility") ||
      path.startsWith("/guidelines") ||
      path.startsWith("/admission") ||
      path.startsWith("/outpatient") ||
      path.startsWith("/access") ||
      path.startsWith("/phones") ||
      path.startsWith("/rights") ||
      path.startsWith("/portal") ||
      path.startsWith("/emergency"),
  },
  {
    kind: "link",
    href: "/announcements",
    label: "Ανακοινώσεις",
    match: (path) => path.startsWith("/announcements"),
  },
  {
    kind: "link",
    href: "/contact",
    label: "Επικοινωνία",
    match: (path) => path.startsWith("/contact"),
  },
];

function NavListItem({ title, href }: { title: string; href: string }) {
  return (
    <NavigationMenuLink asChild>
      <Link
        href={href}
        className={cn(
          "block w-full rounded-[3px] px-3 py-2 text-[0.82em] font-medium leading-snug text-white",
          "transition-colors hover:bg-white/10 focus:bg-white/10 focus:outline-none",
        )}
      >
        <T>{title}</T>
      </Link>
    </NavigationMenuLink>
  );
}

function DropdownPanel({ node }: { node: MenuNode }) {
  const cols = node.children.length > 6 ? "grid-cols-2" : "grid-cols-1";

  return (
    <div className="w-full p-1.5">
      <ul className={cn("grid w-full gap-0.5", cols)}>
        {node.children.map((child) => (
          <li key={child.path.join("/")}>
            <NavListItem title={child.title} href={child.url} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteHeader() {
  const { settings } = useCms();
  const primaryNav: Array<NavLink | NavMenu> = settings?.navigation?.length ? settings.navigation.map(link => ({ kind: "link", ...link, match: path => path === link.href })) : PRIMARY_NAV;
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [desktopMenuOpen, setDesktopMenuOpen] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const [homeOnLight, setHomeOnLight] = useState(false);
  const [patientPastHero, setPatientPastHero] = useState(false);
  const [onDarkFooter, setOnDarkFooter] = useState(false);
  const [onDarkEditorial, setOnDarkEditorial] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<FullscreenMenuHandle>(null);
  const isHome = pathname === "/";
  const isRoomExperience = isRoomExperiencePath(pathname);
  const isOrganogram = pathname === "/organization" || pathname.startsWith("/organization/");
  const isAnnouncements = pathname.startsWith("/announcements");
  const isHospital = pathname.startsWith("/hospital");
  const isPharmacyRoom = pathname === "/p/organosi/farmakeftiki/nosokomeiako";
  const hasEditorialHero = !isPharmacyRoom && (pathname === "/p/pye" ||
    pathname === "/p/organosi/oikonomiki" ||
    pathname === "/p/organosi/nosileftiki" ||
    (pathname.startsWith("/p/") && Boolean(SERVICE_DESIGNS[pathname.slice(3)]?.editorial)));
  const isClinicPage = pathname.startsWith("/departments/") && pathname !== "/departments/ypervariki";
  const isPatientGuide =
    pathname.startsWith("/admission") ||
    pathname.startsWith("/outpatient") ||
    pathname.startsWith("/eligibility") ||
    pathname.startsWith("/guidelines") ||
    pathname.startsWith("/access") ||
    pathname.startsWith("/phones") ||
    pathname.startsWith("/rights") ||
    pathname.startsWith("/p/asthenis");
  const isPatientPage = !isPharmacyRoom && (isPatientGuide ||
    pathname === "/p/pye" ||
    pathname.startsWith("/p/organosi/") ||
    pathname === "/p/farmakeio" ||
    isClinicPage);
  const isBlueNav = !onDarkFooter && !(hasEditorialHero && onDarkEditorial) &&
    (isAnnouncements || isPatientPage || isHospital || (isHome && homeOnLight));

  useEffect(() => {
    if (!isPatientGuide) return;
    let frame = 0;
    const update = () => { frame = 0; setPatientPastHero(window.scrollY > 96); };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", schedule); };
  }, [isPatientGuide, pathname]);

  const organosi = MENU.find((item) => item.slug === "organosi");
  const asthenis = MENU.find((item) => item.slug === "asthenis");

  const menuNodes: Record<MenuSlug, MenuNode | undefined> = {
    organosi,
    asthenis,
  };

  useEffect(() => {
    // Keep the menu over the outgoing page until Next commits the destination.
    const frame = requestAnimationFrame(() => {
      setMobileOpen(false);
      setPendingHref(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  useEffect(() => {
    let lastY = window.scrollY;
    let direction = 0;
    let distance = 0;
    let frame = requestAnimationFrame(() => {
      frame = 0;
      setHeaderHidden(false);
    });
    const update = () => {
      frame = 0;
      const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const y = Math.max(0, Math.min(window.scrollY, maxY));
      const delta = y - lastY;
      lastY = y;
      const nextDirection = Math.sign(delta);
      if (nextDirection && nextDirection !== direction) distance = 0;
      if (nextDirection) direction = nextDirection;
      distance += Math.abs(delta);

      const keyboardFocus = headerRef.current?.querySelector(":focus-visible");
      if (y <= (headerRef.current?.offsetHeight ?? 96) || mobileOpen || desktopMenuOpen || keyboardFocus) {
        setHeaderHidden(false);
        distance = 0;
      } else if (distance >= (direction > 0 ? 20 : 10)) {
        setHeaderHidden(direction > 0);
        distance = 0;
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
    };
  }, [pathname, mobileOpen, desktopMenuOpen]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const midpoint = (headerRef.current?.querySelector(".site-chrome-inner")?.getBoundingClientRect().height ?? 96) / 2;
      const footer = document.getElementById("site-footer");
      const footerRect = footer?.getBoundingClientRect();
      setOnDarkFooter(Boolean(footerRect && footerRect.top <= midpoint && footerRect.bottom > midpoint));
      if (hasEditorialHero) {
        const dark = document.querySelector('main [data-header-theme="dark"]');
        const bounds = dark?.getBoundingClientRect();
        setOnDarkEditorial(Boolean(bounds && bounds.top <= midpoint && bounds.bottom > midpoint));
      }
      if (!isHome) return;
      const lightSections = document.querySelectorAll<HTMLElement>('[data-header-theme="light"]');
      setHomeOnLight(Array.from(lightSections).some((section) => {
        const rect = section.getBoundingClientRect();
        const before = section.previousElementSibling;
        const after = section.nextElementSibling;
        // Switch halfway through the pixel band as its lighter color takes over.
        const lead = before?.classList.contains("transition-cubes")
          ? (before.querySelector(".pixel-transition")?.getBoundingClientRect().height ?? 0) / 2
          : 0;
        const tail = after?.classList.contains("transition-cubes")
          ? after.getBoundingClientRect().height - (after.querySelector(".pixel-transition")?.getBoundingClientRect().height ?? 0) / 2
          : 0;
        return rect.top - lead <= midpoint && rect.bottom + tail > midpoint;
      }));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [hasEditorialHero, isHome, pathname]);

  return (
    <header
      ref={headerRef}
      data-theme={isBlueNav ? "light" : "dark"}
      data-transparent-nav={hasEditorialHero}
      data-menu-open={mobileOpen}
      data-scroll-hidden={headerHidden && !mobileOpen && !desktopMenuOpen}
      data-patient-scrolled={isPatientGuide && patientPastHero}
      onFocusCapture={() => setHeaderHidden(false)}
      onClickCapture={event => {
        if (!mobileOpen || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
        if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
        const destination = new URL(link.href, window.location.href);
        if (destination.origin === window.location.origin && destination.pathname !== pathname) {
          setPendingHref(destination.pathname);
        } else {
          setMobileOpen(false);
          setPendingHref(null);
        }
      }}
      className={cn(
        "site-chrome z-40 bg-transparent",
        isBlueNav ? "text-[var(--blue)]" : "text-white",
        isHome || isOrganogram || isHospital || isClinicPage || isPatientGuide || hasEditorialHero || isRoomExperience ? "fixed inset-x-0 top-0" : "sticky top-0",
      )}
    >
      {mobileOpen && <div className="site-menu-surface" aria-hidden="true" />}
      <div className="relative">
        <div
          className={cn(
            FULL_BLEED,
            "site-chrome-inner flex items-center justify-between gap-x-[0.75em]",
            "min-[1440px]:grid min-[1440px]:grid-cols-[minmax(0,auto)_minmax(0,1fr)_minmax(0,auto)] min-[1440px]:items-center",
          )}
        >
          <Link href="/" className="relative z-20 min-w-0 justify-self-start">
            <SiteMark light={!isBlueNav && !mobileOpen} />
          </Link>

          <NavigationMenu
            onValueChange={(value) => setDesktopMenuOpen(value !== "")}
            className={cn(
              "nav-pill !overflow-visible !hidden w-max max-w-full justify-self-center min-[1440px]:!flex",
              isBlueNav && "nav-pill-on-light",
            )}
          >
            <NavigationMenuList className="gap-0 space-x-0">
              {primaryNav.map((item) =>
                item.kind === "link" ? (
                  <NavigationMenuItem key={item.href}>
                    <NavigationMenuLink asChild>
                      <Link
                        href={item.href}
                        className="nav-pill-link"
                        data-active={item.match(pathname) ? "true" : "false"}
                      >
                        <T>{item.label}</T>
                      </Link>
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                ) : (
                  <NavigationMenuItem key={item.slug}>
                    <NavigationMenuTrigger
                      className="nav-pill-link h-auto bg-transparent px-[0.72em] py-[0.7em] text-[0.78em]"
                      data-active={item.match(pathname) ? "true" : "false"}
                    >
                      <T>{item.label}</T>
                    </NavigationMenuTrigger>
                    <NavigationMenuContent>
                      {menuNodes[item.slug] ? item.slug === "organosi"
                        ? <OrganizationDropdown node={menuNodes[item.slug]!} pathname={pathname} />
                        : <DropdownPanel node={menuNodes[item.slug]!} />
                        : null}
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                ),
              )}
            </NavigationMenuList>
          </NavigationMenu>

          <div className="site-header-actions nav-pill relative z-20 flex shrink-0 items-center justify-self-end gap-[0.5em] text-inherit">
          <div className="site-header-controls flex items-center gap-[0.3em]">
          <LanguageSwitch />
          <button
            type="button"
            className={cn(
              "min-h-11 justify-self-end rounded-md px-2 min-[1440px]:hidden",
              "site-mobile-menu-button cursor-pointer",
            )}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-haspopup="dialog"
            onClick={() => { if (mobileOpen) menuRef.current?.close(); else { setPendingHref(null); setMobileOpen(true); } }}
          >
            <span className="site-mobile-menu-label"><T>{mobileOpen ? "Κλείσιμο" : "Μενού"}</T></span>
            {mobileOpen ? <X size={22} aria-hidden="true" /> : <MenuIcon size={22} aria-hidden="true" />}
          </button>
          </div>
          <div className="site-header-appointment hidden shrink-0 min-[1440px]:flex">
            <CtaLink href={PATIENT_SERVICES.home} variant="accent" className="nav-cta"><T>Ραντεβού</T></CtaLink>
          </div>
          </div>
        </div>
      </div>

      <FullscreenMenu ref={menuRef} open={mobileOpen} onOpenChange={setMobileOpen} pathname={pathname} pending={pendingHref !== null} />
    </header>
  );
}
