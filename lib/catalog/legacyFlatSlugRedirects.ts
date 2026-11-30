import { redirectHandbookSection } from "./redirectHandbookSection";
import { TOPICS, topicHref, type Topic } from "./index";

function isCollapsedGroupedTopic(topic: Topic): boolean {
  const grouping = topic.grouping;
  return Boolean(grouping && grouping.subject === grouping.cluster);
}

type FlatSlugRedirect = {
  readonly source: string;
  readonly destination: string;
  readonly permanent: boolean;
};

/**
 * Flat `/{track}/{topic.slug}` → `/{section}{topicHref(topic)}` (one hop, D2).
 * Replaces `groupedTopicLegacyRedirects()` which omitted the handbook section prefix.
 */
export function legacyFlatSlugRedirects(): readonly FlatSlugRedirect[] {
  const rules: FlatSlugRedirect[] = [];
  const seen = new Set<string>();

  const push = (source: string, destination: string) => {
    if (seen.has(source)) {
      return;
    }
    seen.add(source);
    rules.push({ source, destination, permanent: true });
  };

  for (const topic of TOPICS.filter(
    (item) => item.grouping && !item.hideFromSubjectNav,
  )) {
    const logical = topicHref(topic);
    const flatPath = `/${topic.track}/${topic.slug}`;
    if (logical === flatPath) {
      continue;
    }
    const section = redirectHandbookSection(topic);

    push(
      `/:locale(en|ru)/${topic.track}/${topic.slug}`,
      `/:locale/${section}${logical}`,
    );
    push(`/${topic.track}/${topic.slug}`, `/en/${section}${logical}`);

    if (
      isCollapsedGroupedTopic(topic) &&
      topic.grouping!.subject === topic.grouping!.cluster
    ) {
      const { subject, cluster } = topic.grouping!;
      push(
        `/:locale(en|ru)/${topic.track}/${subject}/${cluster}`,
        `/:locale/${section}${logical}`,
      );
      push(`/${topic.track}/${subject}/${cluster}`, `/en/${section}${logical}`);
    }
  }

  return rules;
}
