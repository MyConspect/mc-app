import { sidebarChildrenIndexed } from "@/lib/nav/sidebar-index";
import type { HandbookSection, SidebarRow } from "@/lib/nav/types";

/** Handbook section from pathname only (no locale prefix in rebuild shell). */
export function sectionFromPathname(pathname: string): HandbookSection {
  return pathname === "/interviews" || pathname.startsWith("/interviews/")
    ? "interviews"
    : "conspect";
}

export function sectionHubHref(section: HandbookSection): string {
  return section === "interviews" ? "/interviews" : "/conspect";
}

/** Step-0 root row id for a section, or null if the nav tree has no matching root. */
export function findSectionRootId(
  childIndex: Map<string | null, SidebarRow[]>,
  section: HandbookSection,
): string | null {
  const roots = sidebarChildrenIndexed(childIndex, null);
  return roots.find((row) => row.section === section)?.id ?? null;
}
