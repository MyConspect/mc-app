import { stripLocalePrefix } from "@/lib/i18n/paths";
import { handbookLogicalPathname } from "@/lib/i18n/sectionPaths";
import { splitTopicAndConceptPath } from "./conceptPath";
import { resolveNavConceptId } from "./conceptHash";
import { isConceptGroupSectionId } from "./conceptGroupSection";
import type { NavTopic } from "./types";

function navHrefMatches(pathname: string, href: string): boolean {
  return handbookLogicalPathname(pathname) === handbookLogicalPathname(href);
}

export function navConceptPathOnTopic(
  pathname: string,
  topic: NavTopic,
): boolean {
  const current = handbookLogicalPathname(pathname);
  const target = handbookLogicalPathname(topic.href);
  const targetPath = stripLocalePrefix(target).path;
  const currentPath = stripLocalePrefix(current).path;
  const concepts = flattenNavTopics(topic).flatMap((row) => row.concepts);

  function conceptSegmentMatches(segment: string): boolean {
    return (
      segment.length > 0 &&
      !segment.includes("/") &&
      !isConceptGroupSectionId(segment) &&
      resolveNavConceptId(segment, concepts).length > 0
    );
  }

  if (currentPath.startsWith(`${targetPath}/`)) {
    const segment = currentPath.slice(targetPath.length + 1);
    return conceptSegmentMatches(segment);
  }

  const split = splitTopicAndConceptPath(pathname);
  if (!split || !conceptSegmentMatches(split.conceptSegment)) {
    return false;
  }
  const hubPath = stripLocalePrefix(
    handbookLogicalPathname(split.topicPath),
  ).path;
  return targetPath === hubPath || targetPath.startsWith(`${hubPath}/`);
}

export function flattenNavTopics(topic: NavTopic): readonly NavTopic[] {
  return [
    topic,
    ...(topic.nestedTopics?.flatMap((nested) => flattenNavTopics(nested)) ??
      []),
  ];
}

export function navTopicTreeContainsHref(
  topic: NavTopic,
  pathname: string,
): boolean {
  if (
    navHrefMatches(pathname, topic.href) ||
    navConceptPathOnTopic(pathname, topic)
  ) {
    return true;
  }
  return (
    topic.nestedTopics?.some((nested) =>
      navTopicTreeContainsHref(nested, pathname),
    ) ?? false
  );
}

export function navTopicAtPath(
  topic: NavTopic,
  pathname: string,
): NavTopic | undefined {
  const trail = navTopicTrailAtPath(topic, pathname);
  return trail?.[trail.length - 1];
}

/** Root-to-leaf nav topics for a pathname (includes nested `navParentSlug` children). */
export function navTopicTrailAtPath(
  topic: NavTopic,
  pathname: string,
): readonly NavTopic[] | undefined {
  if (
    navHrefMatches(pathname, topic.href) ||
    navConceptPathOnTopic(pathname, topic)
  ) {
    return [topic];
  }
  for (const nested of topic.nestedTopics ?? []) {
    const trail = navTopicTrailAtPath(nested, pathname);
    if (trail) {
      return [topic, ...trail];
    }
  }
  return undefined;
}
