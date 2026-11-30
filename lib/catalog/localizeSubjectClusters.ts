import { catalogBlurb } from "@/lib/i18n/catalog";
import type { Locale } from "@/lib/i18n/locales";
import { withLocale } from "@/lib/i18n/paths";
import {
  attachTitleTwinHubChildLists,
  expandClusterSectionsForConceptIndex,
  type ClusterConceptIndexExpandOptions,
  type SubjectClusterSection,
} from "./clusterConceptIndex";
import {
  clusterHref,
  clusterTargetHref,
  subjectClusterCards,
  topicsForCluster,
} from "./index";
import type { Subject, TopicCluster } from "./index";
import { isTrackQuestionCluster } from "./index";
import { areRedundantNavTitles } from "@/lib/nav/navUtils";
import {
  stripRedundantClusterTitleItems,
  subjectClustersForTitleTwinRollup,
} from "./clusterConceptIndex";

type LocalizeSubjectClusterOptions = ClusterConceptIndexExpandOptions & {
  /** Subject hubs list concepts under title-twin clusters; track hubs keep cluster links only. */
  readonly expandTitleTwinTopics?: boolean;
};

function clusterIsTitleTwinDedicatedLink(
  subject: Subject,
  cluster: TopicCluster,
): boolean {
  const topics = topicsForCluster(subject, cluster.id);
  if (topics.length !== 1) {
    return false;
  }
  const [topic] = topics;
  if (!areRedundantNavTitles(cluster.title, topic.title)) {
    return false;
  }
  return clusterTargetHref(subject, cluster) !== clusterHref(subject, cluster);
}

const TITLE_TWIN_LINK_ONLY_EXCLUDED_SUBJECTS = new Set([
  "computer-science:data-structures",
  "computer-science:algorithms",
]);

function subjectTitleTwinLinkOnlyExcluded(subject: Subject): boolean {
  return TITLE_TWIN_LINK_ONLY_EXCLUDED_SUBJECTS.has(
    `${subject.track}:${subject.slug}`,
  );
}

/** Node.js-style hubs: cluster headings link to topic pages (no inline concept rows). */
export function subjectHubTitleTwinLinkOnly(
  subject: Subject,
  locale: Locale,
): boolean {
  if (subjectTitleTwinLinkOnlyExcluded(subject)) {
    return false;
  }
  const clusters = subject.clusters.filter(
    (cluster) =>
      !isTrackQuestionCluster(cluster.id) &&
      topicsForCluster(subject, cluster.id).length > 0,
  );
  if (clusters.length <= 1) {
    return false;
  }
  return clusters.every((cluster) =>
    clusterIsTitleTwinDedicatedLink(subject, cluster),
  );
}

export function localizeSubjectClusterSections(
  locale: Locale,
  subject: Subject,
  sections: ReturnType<typeof subjectClusterCards>,
  options?: LocalizeSubjectClusterOptions,
): SubjectClusterSection[] {
  const localized = sections.map((section) => ({
    cluster: {
      ...section.cluster,
      blurb: catalogBlurb(locale, section.cluster.blurb),
    },
    items: section.items.map((item) => ({
      ...item,
      href: withLocale(locale, item.href),
      description: catalogBlurb(locale, item.description),
    })),
  }));
  if (options?.expandTitleTwinTopics === false) {
    const rolled = subjectClustersForTitleTwinRollup(
      subject.slug,
      localized.map((entry) => entry.cluster),
    );
    const rolledIds = new Set(rolled.map((entry) => entry.id));
    const rolledLocalized =
      rolledIds.size < localized.length
        ? localized.filter((section) => rolledIds.has(section.cluster.id))
        : localized;
    if (options?.titleTwinGroupHeadingsOnly) {
      return rolledLocalized.map((section) =>
        attachTitleTwinHubChildLists(locale, section, subject),
      );
    }
    return rolledLocalized.map(stripRedundantClusterTitleItems);
  }
  const { expandTitleTwinTopics: _omit, ...expandOptions } = options ?? {};
  return expandClusterSectionsForConceptIndex(locale, localized, expandOptions);
}

export function attachClusterHeadingHrefs(
  locale: Locale,
  subject: Subject,
  sections: SubjectClusterSection[],
): SubjectClusterSection[] {
  return sections.map((section) => ({
    ...section,
    headingHref: withLocale(
      locale,
      clusterTargetHref(subject, section.cluster),
    ),
  }));
}

/** Localize cluster cards, expand title-twins, attach heading links (canonical for UI). */
export function localizedClusterSectionsForSubject(
  locale: Locale,
  subject: Subject,
  sections: ReturnType<typeof subjectClusterCards>,
  options?: LocalizeSubjectClusterOptions,
): SubjectClusterSection[] {
  return attachClusterHeadingHrefs(
    locale,
    subject,
    localizeSubjectClusterSections(locale, subject, sections, options),
  );
}

export function subjectClusterSectionsForLocale(
  locale: Locale,
  subject: Subject,
  options?: LocalizeSubjectClusterOptions,
): SubjectClusterSection[] {
  return localizedClusterSectionsForSubject(
    locale,
    subject,
    subjectClusterCards(subject),
    options,
  );
}
