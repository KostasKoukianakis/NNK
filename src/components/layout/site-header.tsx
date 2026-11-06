"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { HOSPITAL } from "@/lib/constants";
import { MENU, type MenuNode } from "@/lib/content/site-map";
import { cn, formatPhoneHref } from "@/lib/utils";
import { CtaLink } from "@/components/ui/button";
import { FULL_BLEED, PAGE_WIDTH } from "@/components/ui/glass";
import { SiteMark } from "@/components/layout/site-mark";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

type MenuSlug = "nosokomeio" | "organosi" | "asthenis";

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
    kind: "menu",
    slug: "nosokomeio",
    label: "Νοσοκομείο",
    match: (path) =>
      path.startsWith("/about") ||
      path.startsWith("/history") ||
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

function MobileBranch({ node }: { node: MenuNode }) {
  if (node.children.length === 0) {
    return (
      <Link className="flex min-h-11 items-center px-2" href={node.url}>
        {node.title}
      </Link>
    );
  }

  return (
    <details className="rounded-xl">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between px-2">
        <span>{node.title}</span>
        <span aria-hidden="true">+</span>
      </summary>
      <div className="space-y-1 border-l border-white/20 pb-2 pl-3">
        <Link className="flex min-h-11 items-center px-2 text-white/60" href={node.url}>
          Άνοιγμα ενότητας
        </Link>
        {node.children.map((child) => (
          <MobileBranch key={child.path.join("/")} node={child} />
        ))}
      </div>
    </details>
  );
}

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
        {title}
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
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const emergency = HOSPITAL.phones.emergency[0];
  const isHome = pathname === "/";
  const isOrganogram = pathname === "/organization" || pathname.startsWith("/organization/");
  const isAnnouncements = pathname.startsWith("/announcements");
  const isHistory = pathname.startsWith("/history");
  const isContact = pathname.startsWith("/contact");
  const isPatientPage =
    pathname.startsWith("/admission") ||
    pathname.startsWith("/outpatient") ||
    pathname.startsWith("/eligibility") ||
    pathname.startsWith("/guidelines") ||
    pathname.startsWith("/access") ||
    pathname.startsWith("/phones") ||
    pathname.startsWith("/rights") ||
    pathname.startsWith("/p/asthenis");
  /* Light page + blue nav pills (transparent header, no utility strip) */
  const isBlueNav = isAnnouncements || isPatientPage || isHistory;
  const hideUtilityBar = isHome || isAnnouncements || isContact || isPatientPage || isHistory;

  const nosokomeio = MENU.find((item) => item.slug === "nosokomeio");
  const organosi = MENU.find((item) => item.slug === "organosi");
  const asthenis = MENU.find((item) => item.slug === "asthenis");

  const menuNodes: Record<MenuSlug, MenuNode | undefined> = {
    nosokomeio,
    organosi,
    asthenis,
  };

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <header
      className={cn(
        "site-chrome z-40 bg-transparent",
        isBlueNav ? "text-[var(--blue)]" : "text-white",
        isHome || isOrganogram ? "fixed inset-x-0 top-0" : "sticky top-0",
      )}
    >
      {!hideUtilityBar ? (
        <div className={cn(!isOrganogram && "border-b border-white/10 bg-[var(--blue)]/70 backdrop-blur-md")}>
          <div className={cn(PAGE_WIDTH, "flex flex-wrap items-center justify-between gap-2 py-[0.5em] text-[0.7em]")}>
            <p className="font-mono uppercase tracking-[0.08em] text-white/65">
              {HOSPITAL.addressLine} · {HOSPITAL.secretariatHours}
            </p>
            <a
              className="font-mono font-medium tracking-wide text-[var(--emergency)]"
              href={formatPhoneHref(emergency)}
            >
              Επείγοντα {emergency}
            </a>
          </div>
        </div>
      ) : null}

      <div className="relative">
        <div
          className={cn(
            FULL_BLEED,
            "site-chrome-inner flex items-center justify-between gap-x-[0.75em]",
            "xl:grid xl:grid-cols-[minmax(0,auto)_minmax(0,1fr)_minmax(0,auto)] xl:items-center",
          )}
        >
          <Link href="/" className="relative z-20 min-w-0 shrink-0 justify-self-start">
            <SiteMark light={!isBlueNav} />
          </Link>

          <NavigationMenu
            className={cn(
              "nav-pill !overflow-visible hidden w-max max-w-full justify-self-center xl:flex",
              isBlueNav && "nav-pill-on-light",
            )}
          >
            <NavigationMenuList className="gap-0 space-x-0">
              {PRIMARY_NAV.map((item) =>
                item.kind === "link" ? (
                  <NavigationMenuItem key={item.href}>
                    <NavigationMenuLink asChild>
                      <Link
                        href={item.href}
                        className="nav-pill-link"
                        data-active={item.match(pathname) ? "true" : "false"}
                      >
                        {item.label}
                      </Link>
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                ) : (
                  <NavigationMenuItem key={item.slug}>
                    <NavigationMenuTrigger
                      className="nav-pill-link h-auto bg-transparent px-[0.72em] py-[0.7em] text-[0.78em]"
                      data-active={item.match(pathname) ? "true" : "false"}
                    >
                      {item.label}
                    </NavigationMenuTrigger>
                    <NavigationMenuContent>
                      {menuNodes[item.slug] ? <DropdownPanel node={menuNodes[item.slug]!} /> : null}
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                ),
              )}
            </NavigationMenuList>
          </NavigationMenu>

          <div
            className={cn(
              "relative z-20 hidden shrink-0 justify-self-end xl:flex",
              isBlueNav && "nav-pill nav-pill-on-light nav-pill-right",
            )}
          >
            <CtaLink href="/portal/book" className="nav-cta">
              Ραντεβού
            </CtaLink>
          </div>

          <button
            type="button"
            className={cn(
              "min-h-11 justify-self-end rounded-md px-3 xl:hidden",
              isBlueNav
                ? "border border-[var(--blue)]/25 text-[var(--blue)]"
                : "border border-white/25",
            )}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            onClick={() => setMobileOpen((value) => !value)}
          >
            {mobileOpen ? "Κλείσιμο" : "Μενού"}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div
          id="mobile-nav"
          className={cn(
            PAGE_WIDTH,
            "max-h-[70vh] overflow-auto py-4 xl:hidden",
            isBlueNav
              ? "border-t border-[var(--blue)]/10 bg-white text-[var(--blue)]"
              : "border-t border-white/15 bg-[#033a8f]",
          )}
        >
          <nav aria-label="Κινητή πλοήγηση" className="flex flex-col">
            <a className="flex min-h-11 items-center px-2 text-[var(--emergency)]" href={formatPhoneHref(emergency)}>
              Επείγοντα {emergency}
            </a>
            {PRIMARY_NAV.map((item) =>
              item.kind === "link" ? (
                <Link key={item.href} className="flex min-h-11 items-center px-2" href={item.href}>
                  {item.label}
                </Link>
              ) : menuNodes[item.slug] ? (
                <div key={item.slug}>
                  <p
                    className={cn(
                      "px-2 pt-3 text-xs font-medium uppercase tracking-[0.08em]",
                      isBlueNav ? "text-[var(--blue)]/45" : "text-white/50",
                    )}
                  >
                    {item.label}
                  </p>
                  <MobileBranch node={menuNodes[item.slug]!} />
                </div>
              ) : null,
            )}
            <CtaLink href="/portal/book" className="mt-3">
              Κλείσιμο ραντεβού
            </CtaLink>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
