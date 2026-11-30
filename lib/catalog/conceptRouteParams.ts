import { peelSectionPrefix } from "@/lib/i18n/sectionPaths";
import { pathWithoutLocale } from "@/lib/i18n/paths";
import { handbookNavSections } from "@/lib/nav/handbook";
import { isConceptGroupSectionId } from "@/lib/nav/conceptGroupSection";
import { flattenNavTopics } from "@/lib/nav/topicTree";
import type { NavEntry, NavTopic } from "@/lib/nav/types";
import { pickCanonicalConceptOwnerTopicSlug } from "./conceptOwner";
import {
  getGroupedTopic,
  getSubject,
  topicsForCluster,
  type TrackId,
} from "./index";
import { loadTopicOutline } from "@/lib/parse";

/** Nav href → track-relative segments (locale + conspect/interviews prefix stripped). */
export function topicPathSegments(href: string): readonly string[] {
  const pathOnly = href.split("#")[0] ?? href;
  const withoutLocale = pathWithoutLocale(pathOnly);
  const { rest } = peelSectionPrefix(withoutLocale);
  const normalized = rest.startsWith("/") ? rest : `/${rest}`;
  return normalized.split("/").filter(Boolean);
}

type FlatConceptParam = {
  track: TrackId;
  slug: string;
  concept: string;
};

type GroupedConceptParam = {
  track: TrackId;
  slug: string;
  cluster: string;
  concept: string;
};

function navTopicsFromEntry(entry: NavEntry): readonly NavTopic[] {
  switch (entry.kind) {
    case "topic":
      return flattenNavTopics(entry.topic);
    case "subject":
      return entry.subject.clusters.flatMap((cluster) =>
        cluster.topics.flatMap((topic) => flattenNavTopics(topic)),
      );
    case "cluster":
      return entry.cluster.topics.flatMap((topic) => flattenNavTopics(topic));
    default: {
      const _never: never = entry;
      return _never;
    }
  }
}

function navTopicsInGroup(group: {
  readonly entries: readonly NavEntry[];
  readonly leafTopic?: NavTopic;
  readonly hubTopic?: NavTopic;
}) {
  const topics: NavTopic[] = [];
  for (const entry of group.entries) {
    topics.push(...navTopicsFromEntry(entry));
  }
  if (group.leafTopic) {
    topics.push(...flattenNavTopics(group.leafTopic));
  }
  if (group.hubTopic) {
    topics.push(...flattenNavTopics(group.hubTopic));
  }
  return topics;
}

export function flatConceptRouteParams(): readonly FlatConceptParam[] {
  const out: FlatConceptParam[] = [];
  const seen = new Set<string>();
  for (const section of handbookNavSections("en")) {
    for (const group of section.groups) {
      for (const topic of navTopicsInGroup(group)) {
        const path = topicPathSegments(topic.href);
        if (path.length !== 2) {
          continue;
        }
        for (const concept of topic.concepts) {
          if (isConceptGroupSectionId(concept.id)) {
            continue;
          }
          const key = `${group.id}/${path[1]}/${concept.id}`;
          if (seen.has(key)) {
            continue;
          }
          seen.add(key);
          out.push({
            track: group.id,
            slug: path[1]!,
            concept: concept.id,
          });
        }
      }
    }
  }
  return out;
}

/** Subject hub shorthand: `/track/subject/concept` when the id is unique on that hub. */
export function subjectHubShorthandConceptRouteParams(): readonly FlatConceptParam[] {
  const out: FlatConceptParam[] = [];
  const seen = new Set<string>();
  for (const section of handbookNavSections("en")) {
    for (const group of section.groups) {
      for (const entry of group.entries) {
        if (entry.kind !== "subject") {
          continue;
        }
        const subject = getSubject(group.id, entry.subject.slug);
        if (!subject) {
          continue;
        }
        const ownersByConcept = new Map<string, string[]>();
        for (const cluster of subject.clusters) {
          for (const topic of topicsForCluster(subject, cluster.id)) {
            const outline = loadTopicOutline(topic, "en");
            for (const concept of outline) {
              if (isConceptGroupSectionId(concept.id)) {
                continue;
              }
              const list = ownersByConcept.get(concept.id) ?? [];
              if (!list.includes(topic.slug)) {
                list.push(topic.slug);
                ownersByConcept.set(concept.id, list);
              }
            }
          }
        }
        for (const [conceptId, ownerSlugs] of ownersByConcept) {
          const topicSlug = pickCanonicalConceptOwnerTopicSlug(
            conceptId,
            ownerSlugs,
          );
          if (!topicSlug) {
            continue;
          }
          if (getGroupedTopic(group.id, subject.slug, conceptId)) {
            continue;
          }
          const key = `${group.id}/${subject.slug}/${conceptId}`;
          if (seen.has(key)) {
            continue;
          }
          seen.add(key);
          out.push({
            track: group.id,
            slug: subject.slug,
            concept: conceptId,
          });
        }
      }
    }
  }
  return out;
}

export function groupedConceptRouteParams(): readonly GroupedConceptParam[] {
  const out: GroupedConceptParam[] = [];
  const seen = new Set<string>();
  for (const section of handbookNavSections("en")) {
    for (const group of section.groups) {
      for (const topic of navTopicsInGroup(group)) {
        const path = topicPathSegments(topic.href);
        if (path.length !== 3) {
          continue;
        }
        for (const concept of topic.concepts) {
          if (isConceptGroupSectionId(concept.id)) {
            continue;
          }
          const key = `${group.id}/${path[1]}/${path[2]}/${concept.id}`;
          if (seen.has(key)) {
            continue;
          }
          seen.add(key);
          out.push({
            track: group.id,
            slug: path[1]!,
            cluster: path[2]!,
            concept: concept.id,
          });
        }
      }
    }
  }
  return out;
}
