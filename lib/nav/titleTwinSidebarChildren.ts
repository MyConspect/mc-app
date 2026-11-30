import { clusterIdsRolledUnderTitleTwinParent } from "@/lib/catalog/titleTwinClusterRollup";
import type { NavCluster, NavTopic } from "./types";

export type TitleTwinChildLink = {
  readonly key: string;
  readonly title: string;
  readonly href: string;
};

export function titleTwinChildLinksForCluster(
  cluster: NavCluster,
  subjectSlug: string,
  subjectClusters: readonly NavCluster[],
): readonly TitleTwinChildLink[] {
  const links: TitleTwinChildLink[] = (cluster.nestedClusters ?? []).map(
    (nested, index) => ({
      key: `${nested.href}:${index}`,
      title: nested.title,
      href: nested.href,
    }),
  );
  for (const childId of clusterIdsRolledUnderTitleTwinParent(
    subjectSlug,
    cluster.id,
  )) {
    const sibling = subjectClusters.find((entry) => entry.id === childId);
    if (!sibling) {
      continue;
    }
    links.push({
      key: sibling.id,
      title: sibling.title,
      href: sibling.href,
    });
  }
  return links;
}

export function navTopicStubForTitleTwinChild(
  link: TitleTwinChildLink,
): NavTopic {
  return {
    slug: link.key,
    href: link.href,
    title: link.title,
    blurb: "",
    concepts: [],
  };
}
