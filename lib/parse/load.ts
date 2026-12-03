import fs from "node:fs";
import path from "node:path";
import {
  DEFAULT_CONTENT_LOCALE,
  type ContentLocale,
} from "@/lib/i18n/locales";
import { resourcesRoot } from "@/lib/resourcesRoot";
import { parseTopicMarkdown, type ParsedTopic } from "@/lib/parse/parse";

export function topicFilePath(
  basename: string,
  locale: ContentLocale = DEFAULT_CONTENT_LOCALE,
): string {
  return path.join(resourcesRoot(), locale, `${basename}.md`);
}

export function readTopicMarkdown(
  basename: string,
  locale: ContentLocale = DEFAULT_CONTENT_LOCALE,
): string {
  return fs.readFileSync(topicFilePath(basename, locale), "utf8");
}

export async function loadParsedTopic(
  basename: string,
  locale: ContentLocale = DEFAULT_CONTENT_LOCALE,
): Promise<ParsedTopic> {
  const markdown = readTopicMarkdown(basename, locale);
  return parseTopicMarkdown(markdown, locale);
}