import type { BrowseCard, Subject, Topic, TopicCluster } from "@/lib/catalog";
import type { SubjectClusterSection } from "@/lib/catalog/clusterConceptIndex";
import type { SubjectHubConcept } from "@/lib/catalog/subjectHubConcepts";
import type { Locale } from "@/lib/i18n/locales";
import type { Concept, ConceptOutline } from "@/lib/parse";

export type TopicLeafConcept = Concept | ConceptOutline;
import type { loadTopicPage } from "@/lib/parse";

export type LoadedTopicPage = NonNullable<
  Awaited<ReturnType<typeof loadTopicPage>>
>;

export type TopicLeafLayout =
  | {
      readonly mode: "cluster-index";
      readonly topic: Topic;
      readonly concepts: readonly TopicLeafConcept[];
      readonly catalogCluster: TopicCluster;
      readonly shallowKind: "group-headings" | "topic-cards";
      readonly shallowItems: readonly BrowseCard[];
      readonly showIndexTitle: boolean;
      readonly indexHeading: string;
      readonly groupInterviewSections: boolean;
    }
  | {
      readonly mode: "concept-list";
      readonly topic: Topic;
      readonly concepts: readonly TopicLeafConcept[];
      readonly pathConceptId: string;
      readonly showIndexTitle: boolean;
      readonly indexHeading: string;
      readonly groupInterviewSections: boolean;
      readonly interviewAccordionIndex: boolean;
      readonly topicTitle: string | undefined;
    };

export type SubjectHubSectionBundles =
  | {
      readonly variant: "segmented";
      readonly groupedSections: ReturnType<
        typeof import("@/lib/catalog").subjectSectionClusterCards
      >;
      readonly rootSections: SubjectClusterSection[];
      readonly afterRootSections: SubjectClusterSection[];
      readonly sections: undefined;
      readonly sectionsNested: undefined;
    }
  | {
      readonly variant: "cluster-index";
      readonly groupedSections: undefined;
      readonly rootSections: undefined;
      readonly afterRootSections: undefined;
      readonly sections: SubjectClusterSection[] | undefined;
      readonly sectionsNested: SubjectClusterSection[] | undefined;
    };

export type SubjectHubPageModel = {
  readonly subject: Subject;
  readonly introLoaded: LoadedTopicPage | undefined;
  readonly introConspectConcepts: readonly Concept[] | undefined;
  readonly sections: SubjectClusterSection[] | undefined;
  readonly sectionsNested: SubjectClusterSection[] | undefined;
  readonly rootSections: SubjectClusterSection[] | undefined;
  readonly groupedSections:
    | {
        readonly section: import("@/lib/catalog").SubjectSection;
        readonly clusters: SubjectClusterSection[];
      }[]
    | undefined;
  readonly afterRootSections: SubjectClusterSection[] | undefined;
  readonly hubGroupConcepts: readonly SubjectHubConcept[];
  readonly hubDetailConcepts: readonly Concept[] | undefined;
  readonly titleTwinHubConcepts: readonly SubjectHubConcept[];
  readonly titleTwinConceptsByClusterId: Readonly<
    Record<string, readonly SubjectHubConcept[]>
  >;
};
