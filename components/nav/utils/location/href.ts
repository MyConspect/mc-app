import { localeFromPathname, withLocale } from "@/lib/i18n/paths";
import { withHandbookSection } from "@/lib/i18n/sectionPaths";
import type { Crumb, NavCluster, NavSubject } from "@/lib/nav";
import { hashIdFrom } from "@/lib/nav/navUtils";
import { inferNavRootSection } from "@/lib/nav/sections";
import { clusterTrailCrumbs } from "./shared";
import { isActiveHref } from "./active";

/** Hash-specific nav rows must not all match a bare topic URL (title-twin `##` groups). */
export function hrefPathMatchesHighlight(
  highlightPathname: string,
  activeConceptId: string,
  hrefPath: string,
  hrefHash: string,
): boolean {
  if (!isActiveHref(highlightPathname, hrefPath)) {
    return false;
  }
  const fragment = hashIdFrom(hrefHash);
  if (!fragment) {
    return true;
  }
  return activeConceptId === fragment;
}

/** Prefixed handbook href for breadcrumb links (locale + section + logical path). */
export function crumbHrefForPathname(href: string, pathname: string): string {
  return withHandbookSection(href, inferNavRootSection(pathname));
}

export function clusterTrailCrumbHrefs(
  cluster: NavCluster,
  subject: Pick<NavSubject, "flatNav"> | undefined,
  pathname: string,
  locale: ReturnType<typeof localeFromPathname>,
): readonly Crumb[] {
  return clusterTrailCrumbs(cluster, subject).map((crumb) => ({
    ...crumb,
    href: crumb.href
      ? crumbHrefForPathname(withLocale(locale, crumb.href), pathname)
      : undefined,
  }));
}
