import { ConceptList, TopicNavConceptsProvider } from "@/components/topic";
import { GroupedClusterTopicIndex } from "@/components/topic/GroupedClusterTopicIndex";
import { HANDBOOK_INDEX_MAIN_PAD } from "@/components/topic/conceptIndexStyles";
import { FALLBACK_NOTE_BADGE } from "@/lib/i18n/chrome";
import type { Locale } from "@/lib/i18n/locales";
import { conceptsForConspectTopic } from "@/lib/nav/navUtils";
import {
  loadTypesHubConcepts,
  topicUsesGroupedConceptIndex,
} from "@/lib/parse";
import { resolveTopicLeafLayout } from "@/lib/topic-page/resolveTopicLeafLayout";
import type { Concept } from "@/lib/parse";
import type { LoadedTopicPage } from "@/lib/topic-page/topicPageBySlug.types";

export async function TopicLeafPageBySlug({
  locale,
  trackId,
  loaded,
  pathConceptId = "",
}: {
  readonly locale: Locale;
  readonly trackId: string;
  readonly loaded: LoadedTopicPage;
  readonly pathConceptId?: string;
}) {
  const groupedHubConcepts = topicUsesGroupedConceptIndex(loaded.topic)
    ? await loadTypesHubConcepts(trackId, locale)
    : undefined;
  const pageConcepts = conceptsForConspectTopic(
    loaded.topic,
    groupedHubConcepts ?? loaded.parsed.concepts,
  );
  const pageConceptsForLayout = pageConcepts as readonly Concept[];
  const layout = resolveTopicLeafLayout({
    locale,
    trackId,
    topic: loaded.topic,
    parsedTitle: loaded.parsed.title,
    pageConcepts: pageConceptsForLayout,
    pathConceptId,
    hasGroupedHubConcepts: groupedHubConcepts !== undefined,
  });
  const concepts = layout.concepts as readonly Concept[];

  return (
    <main
      className={`handbook-topic-main flex min-h-0 w-full max-w-none flex-1 flex-col ${HANDBOOK_INDEX_MAIN_PAD}`}
    >
      {loaded.usedFallback ? (
        <p className="mb-4 text-sm text-amber-700 dark:text-amber-300">
          {FALLBACK_NOTE_BADGE[locale]}
        </p>
      ) : null}
      {layout.mode === "cluster-index" ? (
        <GroupedClusterTopicIndex
          topic={layout.topic}
          concepts={concepts}
          shallowItems={layout.shallowItems}
          indexHeading={layout.showIndexTitle ? layout.indexHeading : undefined}
          groupInterviewSections={layout.groupInterviewSections}
          emptyMessage="No concepts were parsed from this topic."
        />
      ) : (
        <TopicNavConceptsProvider
          concepts={concepts}
          pathConceptId={layout.pathConceptId}
        >
          <ConceptList
            concepts={concepts}
            emptyMessage="No concepts were parsed from this topic."
            groupInterviewSections={layout.groupInterviewSections}
            interviewAccordionIndex={layout.interviewAccordionIndex}
            topicTitle={layout.topicTitle}
            indexHeading={
              layout.showIndexTitle ? layout.indexHeading : undefined
            }
          />
        </TopicNavConceptsProvider>
      )}
    </main>
  );
}
