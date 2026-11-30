import {
  getTopic,
  topicFromConspectSegments,
  topicHref,
  type Topic,
  type TrackId,
} from "@/lib/catalog";
import { groupedTopicHref } from "@/lib/catalog/topicPath";
import { handbookLogicalPathname } from "@/lib/i18n/sectionPaths";
import {
  localeFromPathname,
  stripLocalePrefix,
  withLocale,
} from "@/lib/i18n/paths";
import { resolveNavConceptId } from "./conceptHash";
import { isConceptGroupSectionId } from "./conceptGroupSection";

/** Path URL for an open concept (no `#`). Section-only index focus still uses hash. */
export function conceptPathHref(
  topicHrefValue: string,
  conceptId: string,
): string {
  const base = topicHrefValue.replace(/\/$/, "");
  const id = conceptId.replace(/^#/, "").trim();
  if (!id || isConceptGroupSectionId(id)) {
    return topicHrefValue;
  }
  return `${base}/${id}`;
}

export function splitTopicAndConceptPath(logicalPathname: string): {
  topicPath: string;
  conceptSegment: string;
} | null {
  const normalized = handbookLogicalPathname(logicalPathname);
  const { path } = stripLocalePrefix(normalized);
  const segments = path.split("/").filter(Boolean);
  if (segments.length < 3) {
    return null;
  }
  const conceptSegment = segments[segments.length - 1] ?? "";
  const topicPath = `/${segments.slice(0, -1).join("/")}`;
  return { topicPath, conceptSegment };
}

function topicAtPathname(pathname: string): Topic | undefined {
  const logical = handbookLogicalPathname(pathname);
  const { path } = stripLocalePrefix(logical);
  const segments = path.split("/").filter(Boolean);
  if (segments.length < 2) {
    return undefined;
  }
  const track = segments[0];
  if (!track) {
    return undefined;
  }
  return topicFromConspectSegments(track, segments.slice(1));
}

function pathnameIsTopicLeaf(pathname: string, topic: Topic): boolean {
  const logical = handbookLogicalPathname(pathname);
  const hrefs = [
    handbookLogicalPathname(topicHref(topic)),
    groupedTopicHref(topic)
      ? handbookLogicalPathname(groupedTopicHref(topic)!)
      : null,
  ].filter((href): href is string => Boolean(href));
  return hrefs.some((href) => logical === href);
}

/** `#branching` on `/other/git/branching` is a cluster slug, not an open concept. */
export function stripTopicLeafHashFragment(
  pathname: string,
  fragmentId: string,
): string {
  if (!fragmentId || isConceptGroupSectionId(fragmentId)) {
    return fragmentId;
  }
  const split = splitTopicAndConceptPath(pathname);
  if (!split || split.conceptSegment !== fragmentId) {
    return fragmentId;
  }
  const topicLeaf = topicAtPathname(pathname);
  if (topicLeaf && pathnameIsTopicLeaf(pathname, topicLeaf)) {
    return "";
  }
  return fragmentId;
}

export function conceptIdFromPathname(
  pathname: string,
  concepts: readonly { readonly id: string }[] | null | undefined,
): string {
  const split = splitTopicAndConceptPath(pathname);
  if (!split) {
    return "";
  }
  const { conceptSegment } = split;
  if (isConceptGroupSectionId(conceptSegment)) {
    return "";
  }
  const topicLeaf = topicAtPathname(pathname);
  if (topicLeaf && pathnameIsTopicLeaf(pathname, topicLeaf)) {
    return "";
  }
  if (concepts?.length) {
    const resolved = resolveNavConceptId(conceptSegment, concepts);
    if (resolved && concepts.some((concept) => concept.id === resolved)) {
      return resolved;
    }
  }
  const fallback = resolveNavConceptId(conceptSegment, concepts ?? []);
  return fallback || conceptSegment;
}

/** Stable topic key for comparing handbook paths (concept path or topic leaf). */
export function handbookTopicKey(pathname: string): string {
  const topic = topicForConceptPathname(pathname) ?? topicAtPathname(pathname);
  if (!topic) {
    return "";
  }
  return `${topic.track}:${topic.slug}`;
}

/** Logical path prefix for the handbook topic (strip a single concept segment when present). */
export function handbookTopicPathPrefix(pathname: string): string {
  const logical = handbookLogicalPathname(pathname);
  const split = splitTopicAndConceptPath(pathname);
  if (!split) {
    return logical;
  }
  const topicLeaf = topicAtPathname(pathname);
  if (topicLeaf && pathnameIsTopicLeaf(pathname, topicLeaf)) {
    return logical;
  }
  const locale = localeFromPathname(pathname);
  const topicPathWithLocale = withLocale(locale, split.topicPath);
  return handbookLogicalPathname(topicPathWithLocale);
}

export function sameHandbookTopicPath(pathA: string, pathB: string): boolean {
  const keyA = handbookTopicKey(pathA);
  const keyB = handbookTopicKey(pathB);
  if (keyA.length > 0 && keyA === keyB) {
    return true;
  }
  const baseA = handbookTopicPathPrefix(pathA);
  const baseB = handbookTopicPathPrefix(pathB);
  if (baseA.length > 0 && baseA === baseB) {
    return true;
  }
  const logicalA = handbookLogicalPathname(pathA);
  const logicalB = handbookLogicalPathname(pathB);
  const oneSegmentDeeper = (parent: string, child: string): boolean =>
    child.startsWith(`${parent}/`) &&
    !child.slice(parent.length + 1).includes("/");
  return (
    oneSegmentDeeper(logicalA, logicalB) || oneSegmentDeeper(logicalB, logicalA)
  );
}

/** True when the pathname is a catalog topic hub/leaf URL (not an open concept path). */
export function isCatalogTopicLeafPath(pathname: string): boolean {
  const topic = topicAtPathname(pathname) ?? topicForConceptPathname(pathname);
  if (!topic) {
    return false;
  }
  return pathnameIsTopicLeaf(pathname, topic);
}

/** Target path opens a concept leaf under an existing topic URL. */
export function isConceptLeafPathname(pathname: string): boolean {
  if (isCatalogTopicLeafPath(pathname)) {
    return false;
  }
  return splitTopicAndConceptPath(pathname) !== null;
}

export function topicForConceptPathname(pathname: string): Topic | undefined {
  const logical = handbookLogicalPathname(pathname);
  const split = splitTopicAndConceptPath(logical);
  if (!split) {
    return undefined;
  }
  const locale = localeFromPathname(logical);
  const { path } = stripLocalePrefix(logical);
  const segments = path.split("/").filter(Boolean);
  if (segments.length < 2) {
    return undefined;
  }
  const track = segments[0];
  const rest = segments.slice(1, -1);
  if (!track) {
    return undefined;
  }
  const fromConspect = topicFromConspectSegments(track, rest);
  if (fromConspect) {
    return fromConspect;
  }
  return getTopic(track as TrackId, rest[rest.length - 1] ?? "");
}
