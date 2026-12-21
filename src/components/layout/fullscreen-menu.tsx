"use client";
import { LocalizedLink as CmsLink } from "@/components/i18n/localized";


import { PATIENT_SERVICES } from "@/lib/constants";
import { useCms } from "@/components/cms/provider";

import { useCallback, useEffect, useId, useImperativeHandle, useRef, useState, type Ref } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { Text as T } from "@/components/i18n/locale-provider";
import { Localized, LocalizedLink as Link } from "@/components/i18n/localized";
import { CtaLink } from "@/components/ui/button";
import { MENU, type MenuNode } from "@/lib/content/site-map";
import { HOSPITAL } from "@/lib/constants";
import { formatPhoneHref } from "@/lib/utils";
import { getLenisInstance } from "@/lib/scrollControl";
import { AnatomicalHeart, type AnatomicalHeartHandle } from "@/components/visual/anatomical-heart";
import styles from "./fullscreen-menu.module.css";
import { useMenuHeartMask } from "./use-menu-heart-mask";

function MenuBranch({ node, pathname }: { node: MenuNode; pathname: string }) {
  return (
    <li>
      {node.children.length > 0 ? <MenuDisclosure node={node} pathname={pathname} /> : (
        <Link href={node.url} aria-current={node.url === pathname ? "page" : undefined}>
          <T>{node.title}</T>
        </Link>
      )}
    </li>
  );
}

function MenuDisclosure({ node, pathname, heading = false }: { node: MenuNode; pathname: string; heading?: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  const trigger = (
    <button type="button" className={styles.disclosure} aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(value => !value)}>
      <T>{node.title}</T><ChevronDown size={20} aria-hidden="true" />
    </button>
  );
  return (
    <>
      {heading ? <h3>{trigger}</h3> : trigger}
      <div id={id} className={styles.disclosurePanel} data-expanded={expanded} inert={!expanded} aria-hidden={!expanded}>
        <div>
          <ul>
            {node.children.map(child => <MenuBranch key={child.path.join("/")} node={child} pathname={pathname} />)}
          </ul>
        </div>
      </div>
    </>
  );
}

export type FullscreenMenuHandle = { close: () => void };

export function FullscreenMenu({ open, onOpenChange, pathname, pending = false, ref }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pathname: string;
  pending?: boolean;
  ref?: Ref<FullscreenMenuHandle>;
}) {
  const { settings } = useCms();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const exitRef = useRef<Animation | null>(null);
  const surfaceExitRef = useRef<Animation | null>(null);
  const heartRef = useRef<AnatomicalHeartHandle>(null);
  const decorationRef = useRef<HTMLDivElement>(null);
  useMenuHeartMask(open, scrollRef, decorationRef);

  const requestClose = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog || exitRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onOpenChange(false);
      return;
    }
    heartRef.current?.disassemble();
    const frames = [
      { opacity: 1, offset: 0 },
      { opacity: 1, offset: .65 },
      { opacity: 0, offset: 1, easing: "ease-in" },
    ];
    const timing: KeyframeAnimationOptions = { duration: 1000, easing: "linear", fill: "forwards" };
    // One viewport-wide surface paints both the navbar and the menu.
    const surface = dialog.closest("header")?.querySelector<HTMLElement>(".site-menu-surface");
    surfaceExitRef.current = surface?.animate(frames, timing) ?? null;
    exitRef.current = dialog.animate(frames, timing);
    exitRef.current.onfinish = () => onOpenChange(false);
  }, [onOpenChange]);

  useImperativeHandle(ref, () => ({ close: requestClose }), [requestClose]);

  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const header = dialog.closest("header");
    const toolbar = header?.querySelector<HTMLElement>(".site-chrome-inner");
    const trigger = header?.querySelector<HTMLButtonElement>('[aria-controls="mobile-nav"]');
    if (!header || !toolbar) return;
    const lenis = getLenisInstance();
    const wasStopped = lenis?.isStopped;
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    lenis?.stop();
    // Keep the real navbar interactive while the page behind the menu is inert.
    const background = Array.from(document.querySelectorAll<HTMLElement>("main, #site-footer, .cookie-reopen"));
    const inertBefore = background.map(element => element.inert);
    background.forEach(element => { element.inert = true; });
    const measure = () => dialog.style.setProperty("--site-menu-top", `${toolbar.getBoundingClientRect().bottom}px`);
    const observer = new ResizeObserver(measure);
    observer.observe(toolbar);
    measure();
    dialog.show();
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    trigger?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        requestClose();
      } else if (event.key === "Tab") {
        const focusable = Array.from(header.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex="0"]'))
          .filter(element => !element.closest("[inert]") && element.getClientRects().length > 0 && getComputedStyle(element).visibility !== "hidden");
        const first = focusable[0];
        const last = focusable.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault(); last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault(); first?.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    const desktop = window.matchMedia("(min-width: 1440px)");
    const closeOnDesktop = () => { if (desktop.matches) onOpenChange(false); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      observer.disconnect();
      document.removeEventListener("keydown", onKeyDown);
      background.forEach((element, index) => { element.inert = inertBefore[index]; });
      desktop.removeEventListener("change", closeOnDesktop);
      exitRef.current?.cancel();
      exitRef.current = null;
      surfaceExitRef.current?.cancel();
      surfaceExitRef.current = null;
      dialog.close();
      if (header.contains(document.activeElement)) trigger?.focus({ preventScroll: true });
      document.documentElement.style.overflow = overflow;
      if (!wasStopped) lenis?.start();
    };
  }, [open, onOpenChange, requestClose]);

  return (
    <dialog
      id="mobile-nav"
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="fullscreen-menu-title"
      aria-busy={pending}
      data-lenis-prevent
      onCancel={event => { event.preventDefault(); requestClose(); }}
    >
      <h2 id="fullscreen-menu-title" className="sr-only"><T>Μενού</T></h2>
      <div ref={decorationRef} className={styles.decoration} aria-hidden="true">
        {open && <AnatomicalHeart ref={heartRef} tone="soft" presentation="menu-background" className={styles.heart} />}
      </div>
      <div ref={scrollRef} className={styles.scrollArea}>
        <Localized key={String(open)} as="nav" aria-label="Κεντρική πλοήγηση" className={styles.navigation}>
          {settings?.navigation?.length ? settings.navigation.map(link => <MenuDirectLink key={link.href} {...link} pathname={pathname} />) : <>
          <MenuDirectLink href="/" label="Αρχική" pathname={pathname} />
          <MenuSection slug="nosokomeio" pathname={pathname} />
          <MenuDirectLink href="/announcements" label="Ανακοινώσεις" pathname={pathname} />
          <MenuDirectLink href="/contact" label="Επικοινωνία" pathname={pathname} />
          <MenuSection slug="organosi" pathname={pathname} />
          <MenuSection slug="asthenis" pathname={pathname} />
          </>}
        </Localized>
        <div className={styles.breathingRoom} aria-hidden="true" />
        <CtaLink href={PATIENT_SERVICES.home} variant="default" size="lg" className={styles.appointment}><T>Κλείσιμο ραντεβού</T></CtaLink>
        <div className={styles.contact}>
          <span><T>Σούδα, Χανιά</T></span>
          <Link href="/login?mode=staff"><T>Σύνδεση προσωπικού</T><ArrowUpRight size={18} aria-hidden="true" /></Link>
          <CmsLink href={formatPhoneHref(HOSPITAL.phones.emergency[0])}><T>Επείγοντα</T><span><T>{HOSPITAL.phones.emergency[0]}</T></span><ArrowUpRight size={18} aria-hidden="true" /></CmsLink>
        </div>
      </div>
    </dialog>
  );
}

function MenuDirectLink({ href, label, pathname }: { href: string; label: string; pathname: string }) {
  return (
    <section className={styles.section}>
      <h3>
        <Link href={href} aria-current={pathname === href ? "page" : undefined}>
          <T>{label}</T><ArrowUpRight size={22} aria-hidden="true" />
        </Link>
      </h3>
    </section>
  );
}

function MenuSection({ slug, pathname }: { slug: string; pathname: string }) {
  const node = MENU.find(item => item.slug === slug);
  if (!node) return null;
  if (slug === "nosokomeio") return <MenuDirectLink href={node.url} label={node.title} pathname={pathname} />;
  return (
    <section className={styles.section}>
      <MenuDisclosure node={node} pathname={pathname} heading />
    </section>
  );
}
