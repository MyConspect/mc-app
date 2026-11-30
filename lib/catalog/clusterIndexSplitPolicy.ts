import type { SubjectClusterSection } from "./clusterConceptIndex";

function topicPathFromBrowseHref(href: string): string {
  return href.split("#")[0] ?? href;
}

/** One topic page with `##` groups and concepts (title-twin hub index). */
function sectionIsSingleTopicGroupOutline(
  section: SubjectClusterSection,
): boolean {
  const topicPaths = new Set<string>();
  for (const item of section.items) {
    if (item.indexRowKind === "group-heading") {
      continue;
    }
    topicPaths.add(topicPathFromBrowseHref(item.href));
  }
  return topicPaths.size <= 1;
}

/** Split topic `##` groups into separate pane tracks only when mixed with concept links. */
export function clusterIndexShouldSplitTopicGroups(
  sections: readonly SubjectClusterSection[],
): boolean {
  return sections.some((section) => {
    const groupHeadings = section.items.some(
      (item) => item.indexRowKind === "group-heading",
    );
    const conceptLinks = section.items.some(
      (item) => item.indexRowKind !== "group-heading",
    );
    if (!groupHeadings || !conceptLinks) {
      return false;
    }
    if (sectionIsSingleTopicGroupOutline(section)) {
      return false;
    }
    return true;
  });
}
