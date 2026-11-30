"use client";

import { useMemo } from "react";
import { NavHubBrowseIndex } from "@/components/catalog";
import { useHandbookLocation } from "@/components/nav/hooks/useHandbookLocation";
import {
  introConceptsForSubjectHubIndex,
  resolveSubjectHubHashFocus,
} from "@/lib/catalog/filterSubjectHubByHash";
import type { BrowseCard, Topic } from "@/lib/catalog";
import type { Concept } from "@/lib/parse";
import { hashIdFrom } from "@/lib/nav/navUtils";
import { ConceptList } from "./ConceptList";
import { TopicNavConceptsProvider } from "./context/TopicNavConceptsContext";
import { TopicPageTitle } from "./TopicPageTitle";

export function GroupedClusterTopicIndex({
  topic,
  concepts,
  shallowItems,
  indexHeading,
  groupInterviewSections,
  emptyMessage,
}: {
  readonly topic: Topic;
  readonly concepts: readonly Concept[];
  readonly shallowItems: readonly BrowseCard[];
  readonly indexHeading?: string;
  readonly groupInterviewSections: boolean;
  readonly emptyMessage: string;
}) {
  const { location } = useHandbookLocation();
  const hashId = hashIdFrom(location.hash);
  const hubFocus = useMemo(
    () => resolveSubjectHubHashFocus({ hashId, concepts }),
    [hashId, concepts],
  );
  const focusedConcepts = useMemo(
    () => introConceptsForSubjectHubIndex(concepts, concepts, hubFocus),
    [concepts, hubFocus],
  );
  const drillIn =
    hubFocus.kind === "concept-group" || hubFocus.kind === "concept";

  if (drillIn) {
    return (
      <TopicNavConceptsProvider concepts={concepts}>
        {indexHeading?.trim() ? <TopicPageTitle title={indexHeading} /> : null}
        <ConceptList
          concepts={focusedConcepts as Concept[]}
          emptyMessage={emptyMessage}
          groupInterviewSections={groupInterviewSections}
        />
      </TopicNavConceptsProvider>
    );
  }

  return (
    <>
      {indexHeading?.trim() ? <TopicPageTitle title={indexHeading} /> : null}
      <NavHubBrowseIndex items={shallowItems} keyPrefix={topic.slug} />
    </>
  );
}
