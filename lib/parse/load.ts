import fs from "node:fs";
import path from "node:path";
import { cache } from "react";
import { DEFAULT_CONTENT_LOCALE, type ContentLocale } from "@/lib/i18n/locales";
import { resourcesRoot } from "@/lib/resourcesRoot";
import {
  parseTopicConcept,
  parseTopicMarkdown,
  parseTopicOutline,
  type Concept,
  type ConceptOutline,
  type ParsedTopic,
} from "@/lib/parse/parse";

/** Bump when parse/slot logic changes — invalidates in-memory parse caches. */
export const PARSE_LOGIC_REVISION = 2;

type StoredMarkdown = {
  readonly stamp: string;
  readonly markdown: string;
};

type OutlineEntry = {
  readonly stamp: string;
  readonly value: readonly ConceptOutline[];
};

type ParsedEntry = {
  readonly stamp: string;
  readonly promise: Promise<ParsedTopic>;
};

type ConceptEntry = {
  readonly stamp: string;
  readonly promise: Promise<Concept | null>;
};

type ParseCache = {
  markdown: Map<string, StoredMarkdown>;
  outlines: Map<string, OutlineEntry>;
  parsed: Map<string, ParsedEntry>;
  concepts: Map<string, ConceptEntry>;
};

const globalForParse = globalThis as typeof globalThis & {
  __topicParseCache?: ParseCache;
};

function parseCache(): ParseCache {
  globalForParse.__topicParseCache ??= {
    markdown: new Map(),
    outlines: new Map(),
    parsed: new Map(),
    concepts: new Map(),
  };
  return globalForParse.__topicParseCache;
}

function cacheKey(locale: ContentLocale, basename: string): string {
  return `${locale}\0${basename}`;
}

function conceptCacheKey(
  locale: ContentLocale,
  basename: string,
  conceptId: string,
): string {
  return `${locale}\0${basename}\0${conceptId}`;
}

function purgeBasenameCaches(locale: ContentLocale, basename: string): void {
  const prefix = `${locale}\0${basename}`;
  const store = parseCache();
  for (const key of [...store.parsed.keys()]) {
    if (key === prefix) {
      store.parsed.delete(key);
    }
  }
  for (const key of [...store.outlines.keys()]) {
    if (key === prefix) {
      store.outlines.delete(key);
    }
  }
  for (const key of [...store.concepts.keys()]) {
    if (key.startsWith(`${prefix}\0`)) {
      store.concepts.delete(key);
    }
  }
}

function fileStamp(absPath: string): string | undefined {
  try {
    const stat = fs.statSync(absPath);
    return `${stat.mtimeMs}:${stat.size}`;
  } catch {
    return undefined;
  }
}

export function topicFilePath(
  basename: string,
  locale: ContentLocale = DEFAULT_CONTENT_LOCALE,
): string {
  return path.join(resourcesRoot(), locale, `${basename}.md`);
}

function loadMarkdownCached(
  basename: string,
  locale: ContentLocale,
): StoredMarkdown {
  const absPath = topicFilePath(basename, locale);
  const mtime = fileStamp(absPath);
  if (!mtime) {
    throw new Error(`Missing topic file: ${absPath} (cwd=${process.cwd()})`);
  }
  const stamp = `own:${mtime}`;
  const key = cacheKey(locale, basename);
  const store = parseCache().markdown;
  const hit = store.get(key);
  if (hit?.stamp === stamp) {
    return hit;
  }
  if (hit) {
    purgeBasenameCaches(locale, basename);
  }
  const markdown = fs.readFileSync(absPath, "utf8");
  const stored: StoredMarkdown = { stamp, markdown };
  store.set(key, stored);
  return stored;
}

export function readTopicMarkdown(
  basename: string,
  locale: ContentLocale = DEFAULT_CONTENT_LOCALE,
): string {
  return loadMarkdownCached(basename, locale).markdown;
}

function parsedCacheStamp(fileStamp: string): string {
  return `${fileStamp}|rev:${PARSE_LOGIC_REVISION}`;
}

function startParsed(
  store: Map<string, ParsedEntry>,
  key: string,
  stamp: string,
  markdown: string,
  locale: ContentLocale,
  basename: string,
): Promise<ParsedTopic> {
  const promise = parseTopicMarkdown(markdown, locale, {
    sourceBasename: basename,
  });
  store.set(key, { stamp, promise });
  promise.catch(() => {
    const current = store.get(key);
    if (current?.promise === promise) {
      store.delete(key);
    }
  });
  return promise;
}

function loadParsedFromBasename(
  basename: string,
  locale: ContentLocale,
): Promise<ParsedTopic> {
  const { stamp, markdown } = loadMarkdownCached(basename, locale);
  const key = cacheKey(locale, basename);
  const store = parseCache().parsed;
  const parsedStamp = parsedCacheStamp(stamp);
  const hit = store.get(key);
  if (hit?.stamp === parsedStamp) {
    return hit.promise;
  }
  return startParsed(store, key, parsedStamp, markdown, locale, basename);
}

export const loadParsedTopic = cache(
  async (
    basename: string,
    locale: ContentLocale = DEFAULT_CONTENT_LOCALE,
  ): Promise<ParsedTopic> => loadParsedFromBasename(basename, locale),
);

function loadConceptFromBasename(
  basename: string,
  conceptId: string,
  locale: ContentLocale,
): Promise<Concept | null> {
  const { stamp, markdown } = loadMarkdownCached(basename, locale);
  const key = conceptCacheKey(locale, basename, conceptId);
  const store = parseCache().concepts;
  const conceptStamp = parsedCacheStamp(stamp);
  const hit = store.get(key);
  if (hit?.stamp === conceptStamp) {
    return hit.promise;
  }
  const promise = parseTopicConcept(markdown, conceptId, locale, {
    sourceBasename: basename,
  });
  store.set(key, { stamp: conceptStamp, promise });
  promise.catch(() => {
    const current = store.get(key);
    if (current?.promise === promise) {
      store.delete(key);
    }
  });
  return promise;
}

export const loadParsedConcept = cache(
  async (
    basename: string,
    conceptId: string,
    locale: ContentLocale = DEFAULT_CONTENT_LOCALE,
  ): Promise<Concept | null> =>
    loadConceptFromBasename(basename, conceptId, locale),
);

/** Outline-only parse for nav build (shared markdown + outline caches). */
export function loadTopicOutlineCached(
  basename: string,
  locale: ContentLocale,
): readonly ConceptOutline[] {
  const { stamp, markdown } = loadMarkdownCached(basename, locale);
  const key = cacheKey(locale, basename);
  const outlineStamp = `${stamp}|rev:${PARSE_LOGIC_REVISION}`;
  const store = parseCache().outlines;
  const hit = store.get(key);
  if (hit?.stamp === outlineStamp) {
    return hit.value;
  }
  const value = parseTopicOutline(markdown, locale, {
    sourceBasename: basename,
  });
  store.set(key, { stamp: outlineStamp, value });
  return value;
}

export function clearTopicParseCache(): void {
  const store = globalForParse.__topicParseCache;
  if (!store) {
    return;
  }
  store.parsed.clear();
  store.outlines.clear();
  store.concepts.clear();
  store.markdown.clear();
}
