"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Text as T } from "@/components/i18n/locale-provider";
import { LocalizedLink as Link } from "@/components/i18n/localized";
import { NavigationMenuLink } from "@/components/ui/navigation-menu";
import type { MenuNode } from "@/lib/content/site-map";
import styles from "./organization-dropdown.module.css";

function containsPage(node: MenuNode, pathname: string): boolean {
  return node.url === pathname || node.children.some(child => containsPage(child, pathname));
}

function OrganizationPageLink({ node, pathname }: { node: MenuNode; pathname: string }) {
  return <NavigationMenuLink asChild active={node.url === pathname}>
    <Link href={node.url} className={styles.link} aria-current={node.url === pathname ? "page" : undefined}>
      <T>{node.title}</T>
    </Link>
  </NavigationMenuLink>;
}

function OrganizationBranch({ node, pathname }: { node: MenuNode; pathname: string }) {
  const [expanded, setExpanded] = useState(() => containsPage(node, pathname));
  const id = useId();
  const hasChildren = node.children.length > 0;

  return <li className={styles.branch}>
    {hasChildren ? <button type="button" className={`${styles.link} ${styles.toggle}`} aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(value => !value)}>
      <T>{node.title}</T><ChevronDown size={16} aria-hidden="true" />
    </button> : <OrganizationPageLink node={node} pathname={pathname} />}
    {hasChildren && <ul id={id} className={styles.children} hidden={!expanded}>
      {!node.children.some(child => child.url === node.url) && <li><OrganizationPageLink node={node} pathname={pathname} /></li>}
      {node.children.map(child => <OrganizationBranch key={child.path.join("/")} node={child} pathname={pathname} />)}
    </ul>}
  </li>;
}

export function OrganizationDropdown({ node, pathname }: { node: MenuNode; pathname: string }) {
  return <div className={styles.panel} data-organization-dropdown data-lenis-prevent>
    <ul className={styles.groups}>
      {node.children.map(child => <OrganizationBranch key={child.path.join("/")} node={child} pathname={pathname} />)}
    </ul>
  </div>;
}
