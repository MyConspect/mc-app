import { splitHref } from "@/lib/nav";
import { inferNavRootSection } from "@/lib/nav/sections";
import { readPersistedNavRootSection } from "@/lib/nav/rootSectionPreference";
import { withHandbookSection } from "@/lib/i18n/sectionPaths";

function sectionForHandbookNav(currentPath: string) {
  return readPersistedNavRootSection() ?? inferNavRootSection(currentPath);
}

export function resolveHandbookHref(href: string, currentPath: string): string {
  return withHandbookSection(href, sectionForHandbookNav(currentPath));
}

export function resolveHandbookPathHash(
  href: string,
  currentPath?: string,
): { pathname: string; hash: string } {
  const base =
    currentPath ??
    (typeof window !== "undefined" ? window.location.pathname : "");
  const resolved = base ? resolveHandbookHref(href, base) : href;
  return splitHref(resolved);
}