import {
  getTopic,
  topicFromConspectSegments,
  type Topic,
  type TrackId,
} from "@/lib/catalog";
import { handbookLogicalPathname } from "@/lib/i18n/sectionPaths";
import { localeFromPathname, stripLocalePrefix } from "@/lib/i18n/paths";
import { resolveConceptId } from "./conceptHash";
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
  if (concepts?.length) {
    return resolveConceptId(conceptSegment, concepts) || "";
  }
  return conceptSegment;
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
