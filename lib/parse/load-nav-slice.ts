import type { ContentLocale } from "@/lib/i18n/locales";
import type { Concept, ParsedTopic } from "@/lib/parse/parse";
import { loadTopicOutlineCached, readTopicMarkdown } from "@/lib/parse/load";

function topicTitleFromMarkdown(markdown: string): string {
  const match = markdown.match(/^#\s+(.+)$/m);
  return match ? match[1].replace(/[`*_~]/g, "").trim() : "Topic";
}

/** Fast nav build — concepts without rendered HTML (page route loads full parse). */
export function loadTopicNavSlice(
  basename: string,
  locale: ContentLocale,
): ParsedTopic {
  const markdown = readTopicMarkdown(basename, locale);
  const outline = loadTopicOutlineCached(basename, locale);
  const concepts: Concept[] = outline.map((item) => ({
    id: item.id,
    title: item.title,
    html: "",
    ...(item.group ? { group: item.group } : {}),
    ...(item.searchText ? { searchText: item.searchText } : {}),
    ...(item.titleSearchText ? { titleSearchText: item.titleSearchText } : {}),
  }));

  return {
    title: topicTitleFromMarkdown(markdown),
    description: "",
    concepts,
  };
}
