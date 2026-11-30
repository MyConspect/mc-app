import {
  getGroupedTopic,
  getSubject,
  isCollapsedGroupedTopic,
  subjectForTrack,
  topicHref,
} from "./index";
import type { Topic } from "./index";

/** `/databases/core` path segment → catalog topic when the track has one subject. */
export function topicFromSoleSubjectClusterSlug(
  track: string,
  segment: string,
): Topic | undefined {
  if (getSubject(track, segment)) {
    return undefined;
  }
  const sole = subjectForTrack(track as Topic["track"]);
  if (!sole) {
    return undefined;
  }
  const grouped = getGroupedTopic(track, sole.slug, segment);
  if (!grouped || isCollapsedGroupedTopic(grouped)) {
    return undefined;
  }
  return grouped;
}

export function catalogTopicSlugFromTrackPathSegment(
  track: string,
  segment: string,
): string {
  return topicFromSoleSubjectClusterSlug(track, segment)?.slug ?? segment;
}

export function canonicalHrefForTrackSlugPath(
  track: string,
  segment: string,
): string {
  const topic = topicFromSoleSubjectClusterSlug(track, segment);
  if (topic) {
    return topicHref(topic);
  }
  if (getSubject(track, segment)) {
    return `/${track}/${segment}`;
  }
  return `/${track}/${segment}`;
}