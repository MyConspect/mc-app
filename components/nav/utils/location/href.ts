import { localeFromPathname, withLocale } from "@/lib/i18n/paths";
import { withHandbookSection } from "@/lib/i18n/sectionPaths";
import type { Crumb, NavCluster, NavSubject } from "@/lib/nav";
import { inferNavRootSection } from "@/lib/nav/sections";
import { clusterTrailCrumbs } from "./shared";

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