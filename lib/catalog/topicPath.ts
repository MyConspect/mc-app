import {
  SUBJECTS,
  TOPICS,
  getSubject,
  groupedClusterPathPrefix,
  subjectForTrack,
  subjectGroupedOnTrackHub,
  topicsForCluster,
  type Topic,
  type TrackId,
} from "./index";

function subjectForTrackSlug(track: string, slug: string) {
  return SUBJECTS.find(
    (subject) => subject.track === track && subject.slug === slug,
  );
}

export function getGroupedTopic(
  track: string,
  subjectSlug: string,
  clusterId: string,
): Topic | undefined {
  return TOPICS.find(
    (topic) =>
      topic.track === track &&
      topic.grouping?.subject === subjectSlug &&
      topic.grouping?.cluster === clusterId,
  );
}

/** Grouped topic shares one URL segment with its subject hub (e.g. CS Intro on `/…/intro`). */
export function isCollapsedGroupedTopic(topic: Topic): boolean {
  const grouping = topic.grouping;
  return Boolean(grouping && grouping.subject === grouping.cluster);
}

/** Resolve a conspect topic from path segments after the track id (no leading slash). */
export function topicFromConspectSegments(
  track: string,
  segments: readonly string[],
): Topic | undefined {
  const sole = subjectForTrack(track as TrackId);
  if (
    segments.length === 1 &&
    sole &&
    segments[0] !== sole.slug &&
    subjectForTrackSlug(track, sole.slug)
  ) {
    const grouped = getGroupedTopic(track, sole.slug, segments[0]);
    if (grouped) {
      return grouped;
    }
  }
  if (segments.length >= 2 && subjectForTrackSlug(track, segments[0])) {
    const grouped = getGroupedTopic(track, segments[0], segments[1]);
    if (grouped) {
      return grouped;
    }
  }
  if (segments.length === 1 && subjectForTrackSlug(track, segments[0])) {
    const collapsed = getGroupedTopic(track, segments[0], segments[0]);
    if (collapsed && isCollapsedGroupedTopic(collapsed)) {
      return collapsed;
    }
  }
  if (segments.length >= 1) {
    return TOPICS.find(
      (topic) => topic.track === track && topic.slug === segments[0],
    );
  }
  return undefined;
}

export function groupedTopicHref(topic: Topic): string | undefined {
  if (!topic.grouping) {
    return undefined;
  }
  const { subject, cluster } = topic.grouping;
  const prefix = groupedClusterPathPrefix(topic.track, subject);
  if (subject === cluster) {
    if (subjectGroupedOnTrackHub(topic.track, subject)) {
      return prefix;
    }
    return `/${topic.track}/${subject}`;
  }
  return `${prefix}/${cluster}`;
}

export function soleSubjectGroupedCanonicalRedirects(): readonly {
  readonly source: string;
  readonly destination: string;
  readonly permanent: boolean;
}[] {
  const rules: {
    source: string;
    destination: string;
    permanent: boolean;
  }[] = [];
  for (const subject of SUBJECTS) {
    const sole = subjectForTrack(subject.track);
    if (!sole || sole.slug !== subject.slug) {
      continue;
    }
    const sectionPrefixes = ["", "/conspect", "/interviews"] as const;
    for (const sectionPrefix of sectionPrefixes) {
      rules.push(
        {
          source: `/:locale(en|ru)${sectionPrefix}/${subject.track}/${subject.slug}`,
          destination: `/:locale${sectionPrefix}/${subject.track}`,
          permanent: true,
        },
        {
          source: `${sectionPrefix}/${subject.track}/${subject.slug}`,
          destination: `/en${sectionPrefix}/${subject.track}`,
          permanent: true,
        },
        {
          source: `/:locale(en|ru)${sectionPrefix}/${subject.track}/${subject.slug}/:path*`,
          destination: `/:locale${sectionPrefix}/${subject.track}/:path*`,
          permanent: true,
        },
        {
          source: `${sectionPrefix}/${subject.track}/${subject.slug}/:path*`,
          destination: `/en${sectionPrefix}/${subject.track}/:path*`,
          permanent: true,
        },
      );
    }
  }
  return rules;
}

export function soleSubjectGroupedRewrites(): readonly {
  source: string;
  destination: string;
}[] {
  const rules: { source: string; destination: string }[] = [];
  for (const subject of SUBJECTS) {
    const sole = subjectForTrack(subject.track);
    if (!sole || sole.slug !== subject.slug) {
      continue;
    }
    for (const cluster of subject.clusters) {
      rules.push({
        source: `/:locale(en|ru)/${subject.track}/${cluster.id}`,
        destination: `/:locale/${subject.track}/${subject.slug}/${cluster.id}`,
      });
    }
  }
  return rules;
}

export function groupedTopicRouteParams(): readonly {
  track: TrackId;
  subject: string;
  cluster: string;
}[] {
  return TOPICS.filter(
    (topic) =>
      topic.grouping &&
      !isCollapsedGroupedTopic(topic) &&
      !subjectGroupedOnTrackHub(topic.track, topic.grouping.subject),
  ).map((topic) => ({
    track: topic.track,
    subject: topic.grouping!.subject,
    cluster: topic.grouping!.cluster,
  }));
}

function legacyRedirectDestination(topic: Topic): string {
  const subject = topic.grouping
    ? getSubject(topic.track, topic.grouping.subject)
    : undefined;
  if (subject && topic.grouping) {
    const siblings = topicsForCluster(subject, topic.grouping.cluster);
    if (siblings.length > 1) {
      const hub = siblings[0];
      if (hub && topic.slug !== hub.slug) {
        return `/${topic.track}/${topic.slug}`;
      }
    }
  }
  return groupedTopicHref(topic)!;
}

export function groupedTopicLegacyRedirects(): readonly {
  readonly source: string;
  readonly destination: string;
  readonly permanent: boolean;
}[] {
  return TOPICS.filter(
    (topic) => topic.grouping && !topic.hideFromSubjectNav,
  ).flatMap((topic) => {
    const destination = legacyRedirectDestination(topic);
    const legacyDoubleSegment =
      isCollapsedGroupedTopic(topic) &&
      topic.grouping!.subject === topic.grouping!.cluster
        ? [
            {
              source: `/:locale(en|ru)/${topic.track}/${topic.grouping!.subject}/${topic.grouping!.cluster}`,
              destination: `/:locale${destination}`,
              permanent: true,
            },
            {
              source: `/${topic.track}/${topic.grouping!.subject}/${topic.grouping!.cluster}`,
              destination: `/en${destination}`,
              permanent: true,
            },
          ]
        : [];
    return [
      ...legacyDoubleSegment,
      {
        source: `/:locale(en|ru)/${topic.track}/${topic.slug}`,
        destination: `/:locale${destination}`,
        permanent: true,
      },
      {
        source: `/${topic.track}/${topic.slug}`,
        destination: `/en${destination}`,
        permanent: true,
      },
    ];
  });
}
