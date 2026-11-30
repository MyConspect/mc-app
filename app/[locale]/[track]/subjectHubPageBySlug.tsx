import { SubjectPageTitle } from "@/components/topic";
import { SubjectIntroBody } from "@/components/topic/SubjectIntroBody";
import { SubjectClusterHub } from "@/components/catalog";
import { HANDBOOK_INDEX_MAIN_PAD } from "@/components/topic/conceptIndexStyles";
import { FALLBACK_NOTE_BADGE } from "@/lib/i18n/chrome";
import type { Locale } from "@/lib/i18n/locales";
import type { Concept } from "@/lib/parse";
import type { SubjectHubPageModel } from "@/lib/topic-page/topicPageBySlug.types";

export function SubjectHubPageBySlug({
  locale,
  model,
}: {
  readonly locale: Locale;
  readonly model: SubjectHubPageModel;
}) {
  const {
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
    titleTwinConceptsByClusterId: titleTwinByClusterId,
  } = model;
  const titleTwinConceptsByClusterId = titleTwinByClusterId as Readonly<
    Record<string, readonly Concept[]>
  >;

  return (
    <main
      className={`handbook-subject-main flex min-h-0 w-full max-w-none flex-1 flex-col ${HANDBOOK_INDEX_MAIN_PAD}`}
    >
      <SubjectPageTitle
        subjectTitle={subject.title}
        introConcepts={hubGroupConcepts}
        sections={sections}
        rootSections={rootSections}
        groupedSections={groupedSections}
        afterRootSections={afterRootSections}
      />
      {introLoaded && introConspectConcepts ? (
        <SubjectIntroBody
          fallbackBanner={
            introLoaded.usedFallback ? (
              <p className="mb-4 text-sm text-amber-700 dark:text-amber-300">
                {FALLBACK_NOTE_BADGE[locale]}
              </p>
            ) : null
          }
          concepts={introConspectConcepts}
          hubOutlineConcepts={titleTwinHubConcepts}
          emptyMessage="No concepts were parsed from this topic."
          groupInterviewSections={introConspectConcepts.some((concept) =>
            Boolean(concept.group),
          )}
          clusterIndex={{
            sections,
            rootSections,
            groupedSections,
            afterRootSections,
          }}
          sectionsNested={sectionsNested}
          titleTwinConceptsByClusterId={titleTwinConceptsByClusterId}
        />
      ) : (
        <SubjectClusterHub
          sections={sections}
          sectionsNested={sectionsNested}
          rootSections={rootSections}
          groupedSections={groupedSections}
          afterRootSections={afterRootSections}
          hubOutlineConcepts={hubGroupConcepts}
          detailConcepts={hubDetailConcepts}
          titleTwinConceptsByClusterId={titleTwinConceptsByClusterId}
          browseListVariant="concept-index"
          subjectTitle={subject.title}
        />
      )}
    </main>
  );
}
