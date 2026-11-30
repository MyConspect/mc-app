import { getSubject, isTrackId, canonicalClusterHashHref } from "./index";
import { isConceptGroupSectionId } from "@/lib/nav/conceptGroupSection";
import { peelSectionPrefix } from "@/lib/i18n/sectionPaths";
import { stripLocalePrefix, withLocale } from "@/lib/i18n/paths";
import type { Locale } from "@/lib/i18n/locales";

export function subjectHubFromPathname(
  pathname: string,
): { track: string; subject: string; locale: Locale } | null {
  const { locale, path } = stripLocalePrefix(pathname);
  const { rest } = peelSectionPrefix(path);
  const segments = rest.split("/").filter(Boolean);
  if (segments.length !== 2) {
    return null;
  }
  const [track, subjectSlug] = segments;
  if (!isTrackId(track) || !getSubject(track, subjectSlug)) {
    return null;
  }
  return { track, subject: subjectSlug, locale };
}

export function clusterHashRedirectTarget(
  pathname: string,
  hashId: string,
): string | null {
  if (!hashId || isConceptGroupSectionId(hashId)) {
    return null;
  }
  const hit = subjectHubFromPathname(pathname);
  if (!hit) {
    return null;
  }
  const subject = getSubject(hit.track, hit.subject);
  if (!subject) {
    return null;
  }
  const canonical = canonicalClusterHashHref(subject, hashId);
  if (!canonical) {
    return null;
  }
  return withLocale(hit.locale, canonical);
}
