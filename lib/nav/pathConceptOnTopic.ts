import { handbookLogicalPathname } from "@/lib/i18n/sectionPaths";
import { stripLocalePrefix } from "@/lib/i18n/paths";
import { resolveNavConceptId } from "./conceptHash";
import { splitTopicAndConceptPath } from "./conceptPath";
import type { NavTopic } from "./types";
import { navConceptPathOnTopic } from "./topicTree";

function logicalPathWithoutLocale(href: string): string {
  return stripLocalePrefix(handbookLogicalPathname(href)).path;
}

function navHrefEquals(pathname: string, href: string): boolean {
  return handbookLogicalPathname(pathname) === handbookLogicalPathname(href);
}

/**
 * Whether `pathname` opens `conceptId` on `topicHref`, using strict segment
 * resolution against `concepts`. Hub shorthand paths use `navConceptPathOnTopic`.
 */
export function isPathConceptOnTopic(
  pathname: string,
  topicHref: string,
  conceptId: string,
  concepts: readonly { readonly id: string }[],
): boolean {
  if (!conceptId) {
    return false;
  }
  if (navHrefEquals(pathname, topicHref)) {
    return true;
  }
  const split = splitTopicAndConceptPath(pathname);
  if (!split) {
    return false;
  }
  const topicPath = logicalPathWithoutLocale(topicHref);
  const resolved = resolveNavConceptId(split.conceptSegment, concepts);
  if (split.topicPath === topicPath) {
    return resolved === conceptId;
  }
  if (resolved !== conceptId) {
    return false;
  }
  const stub = {
    href: topicHref,
    slug: "",
    title: "",
    concepts,
  } as NavTopic;
  return navConceptPathOnTopic(pathname, stub);
}