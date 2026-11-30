import {
  subjectAfterSectionClusterCards,
  subjectIntroTopicSlug,
  subjectRootClusterCards,
  subjectSectionClusterCards,
  type Subject,
  type TrackId,
} from "@/lib/catalog";
import type { ClusterConceptIndexExpandOptions } from "@/lib/catalog/clusterConceptIndex";
import {
  localizedClusterSectionsForSubject,
  subjectClusterSectionsForLocale,
  subjectHubTitleTwinLinkOnly,
} from "@/lib/catalog/localizeSubjectClusters";
import { filterSubjectClusterSectionsForIntro } from "@/lib/catalog/subjectIntroClusters";
import {
  subjectHubDetailConcepts,
  subjectHubOutlineConcepts,
} from "@/lib/catalog/subjectHubConcepts";
import {
  titleTwinClusterConceptsByClusterId,
  titleTwinOutlineConceptsForSubject,
} from "@/lib/catalog/titleTwinHubConcepts";
import type { Locale } from "@/lib/i18n/locales";
import { conceptsForConspectTopic } from "@/lib/nav/navUtils";
import { loadTopicPage } from "@/lib/parse";
import type { SubjectHubPageModel } from "./topicPageBySlug.types";

const SUBJECT_HUB_CLUSTER_INDEX_SHALLOW: ClusterConceptIndexExpandOptions = {
  multiTopicChildren: "topics",
};

const SUBJECT_HUB_CLUSTER_INDEX_NESTED: ClusterConceptIndexExpandOptions = {
  multiTopicChildren: "nested",
};

const TITLE_TWIN_HUB_INDEX_OPTIONS = {
  expandTitleTwinTopics: false,
  titleTwinGroupHeadingsOnly: true,
} as const;

function localizeGroupedClusterSections(
  locale: Locale,
  subject: Subject,
  sections: ReturnType<typeof subjectSectionClusterCards>,
) {
  return sections.map((section) => ({
    section: section.section,
    clusters: localizedClusterSectionsForSubject(
      locale,
      subject,
      section.clusters.map((entry) => ({
        cluster: entry.cluster,
        items: entry.items,
      })),
    ),
  }));
}

export async function buildSubjectHubPageModel({
  locale,
  trackId,
  subject,
}: {
  readonly locale: Locale;
  readonly trackId: TrackId;
  readonly subject: Subject;
}): Promise<SubjectHubPageModel> {
  const hasSections = Boolean(subject.sections?.length);
  const groupedSections = hasSections
    ? localizeGroupedClusterSections(
        locale,
        subject,
        subjectSectionClusterCards(subject),
      )
    : undefined;
  const rootSections = hasSections
    ? localizedClusterSectionsForSubject(
        locale,
        subject,
        subjectRootClusterCards(subject),
      )
    : undefined;
  const afterRootSections = hasSections
    ? localizedClusterSectionsForSubject(
        locale,
        subject,
        subjectAfterSectionClusterCards(subject),
      )
    : undefined;

  const introSlug = subjectIntroTopicSlug(subject);
  const introLoaded = introSlug
    ? await loadTopicPage(trackId, introSlug, locale)
    : undefined;
  const introConspectConcepts = introLoaded
    ? conceptsForConspectTopic(introLoaded.topic, introLoaded.parsed.concepts)
    : undefined;

  const titleTwinLinkOnly = subjectHubTitleTwinLinkOnly(subject, locale);
  const subjectHubIndexOptions = titleTwinLinkOnly
    ? TITLE_TWIN_HUB_INDEX_OPTIONS
    : {
        ...SUBJECT_HUB_CLUSTER_INDEX_SHALLOW,
        expandTitleTwinTopics: true,
      };
  const subjectHubNestedIndexOptions = titleTwinLinkOnly
    ? TITLE_TWIN_HUB_INDEX_OPTIONS
    : {
        ...SUBJECT_HUB_CLUSTER_INDEX_NESTED,
        expandTitleTwinTopics: true,
      };

  const clusterSections =
    groupedSections || rootSections || afterRootSections
      ? undefined
      : subjectClusterSectionsForLocale(
          locale,
          subject,
          subjectHubIndexOptions,
        );
  const clusterSectionsNested =
    clusterSections === undefined
      ? undefined
      : subjectClusterSectionsForLocale(
          locale,
          subject,
          subjectHubNestedIndexOptions,
        );

  const sections = clusterSections
    ? filterSubjectClusterSectionsForIntro(
        subject,
        clusterSections,
        Boolean(introLoaded),
      )
    : clusterSections;
  const sectionsNested = clusterSectionsNested
    ? filterSubjectClusterSectionsForIntro(
        subject,
        clusterSectionsNested,
        Boolean(introLoaded),
      )
    : clusterSectionsNested;

  const titleTwinHubConcepts = titleTwinOutlineConceptsForSubject(
    subject,
    locale,
  );
  const hubOutlineConcepts = subjectHubOutlineConcepts(subject, locale);
  const hubDetailConcepts = introConspectConcepts
    ? introConspectConcepts
    : await subjectHubDetailConcepts(subject, locale);
  const hubGroupConcepts = introConspectConcepts ?? hubOutlineConcepts;
  const conceptPoolForTitleTwin = hubDetailConcepts ?? hubOutlineConcepts;
  const titleTwinConceptsByClusterId = titleTwinClusterConceptsByClusterId(
    subject,
    locale,
    conceptPoolForTitleTwin,
  );

  return {
    subject,
    introLoaded,
    introConspectConcepts,
    sections,
    sectionsNested,
    rootSections,
    groupedSections,
    afterRootSections,
    hubGroupConcepts,
    hubDetailConcepts,
    titleTwinHubConcepts,
    titleTwinConceptsByClusterId,
  };
}