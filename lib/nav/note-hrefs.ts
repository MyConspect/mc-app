import type { CatalogNode } from "@/lib/catalog/types";
import type { ContentLocale } from "@/lib/i18n/locales";
import type { CatalogNavBuild } from "@/lib/nav/build-from-catalog";
import { resolveNoteBasenameAlias } from "@/lib/nav/note-basename-aliases";
import { parseConceptRowId } from "@/lib/nav/row-id";

export type HrefForFileOptions = {
  readonly hash?: string;
  readonly linkText?: string;
  readonly locale?: ContentLocale;
};

type ConceptLocator = {
  readonly href: string;
  readonly basename: string;
};

type NoteHrefIndex = {
  readonly topicByBasename: ReadonlyMap<string, string>;
  readonly conceptByKey: ReadonlyMap<string, string>;
  readonly catalogBasenames: ReadonlySet<string>;
  readonly conceptsById: ReadonlyMap<string, readonly ConceptLocator[]>;
};

const indexByLocale = new Map<ContentLocale, NoteHrefIndex>();

function normalizeBasename(file: string): string {
  return file.replace(/\.md$/i, "").trim();
}

function compactSlug(id: string): string {
  return id.replace(/-/g, "");
}

/** Pick a concept id from a legacy `#` fragment (no hash appended to output hrefs). */
function conceptIdFromFragment(
  linkText: string | undefined,
  hash: string | undefined,
): string | undefined {
  if (!hash) {
    return undefined;
  }
  const raw = hash.replace(/^#/, "").trim();
  if (!raw) {
    return undefined;
  }
  const fromText = linkText
    ? linkText
        .toLowerCase()
        .replace(/[`*_~]/g, "")
        .replace(/&/g, " and ")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 96)
    : "";
  if (
    fromText &&
    (raw === fromText || compactSlug(raw) === compactSlug(fromText))
  ) {
    return fromText;
  }
  if (raw.startsWith("q-") && fromText.length >= 12) {
    return fromText;
  }
  if (
    fromText.length === 96 &&
    compactSlug(raw).startsWith(compactSlug(fromText))
  ) {
    return fromText;
  }
  return raw;
}

export function registerNoteHrefIndex(
  locale: ContentLocale,
  catalog: readonly CatalogNode[],
  build: CatalogNavBuild,
): void {
  const topicByBasename = new Map<string, string>();
  for (const node of catalog) {
    if (!node.markdownBasename) {
      continue;
    }
    const row = build.rows.find((r) => r.id === node.id);
    if (row) {
      topicByBasename.set(node.markdownBasename, row.href);
    }
  }

  const conceptByKey = new Map<string, string>();
  const conceptsById = new Map<string, ConceptLocator[]>();
  for (const row of build.rows) {
    const ref = parseConceptRowId(row.id);
    if (!ref) {
      continue;
    }
    conceptByKey.set(`${ref.basename}:${ref.conceptId}`, row.href);
    const list = conceptsById.get(ref.conceptId) ?? [];
    list.push({ href: row.href, basename: ref.basename });
    conceptsById.set(ref.conceptId, list);
  }

  const catalogBasenames = new Set(topicByBasename.keys());

  indexByLocale.set(locale, {
    topicByBasename,
    conceptByKey,
    catalogBasenames,
    conceptsById,
  });
}

export function clearNoteHrefIndex(locale?: ContentLocale): void {
  if (locale === undefined) {
    indexByLocale.clear();
    return;
  }
  indexByLocale.delete(locale);
}

function resolveConceptInBasename(
  index: NoteHrefIndex,
  basename: string,
  conceptId: string,
): string | undefined {
  const exact = index.conceptByKey.get(`${basename}:${conceptId}`);
  if (exact) {
    return exact;
  }
  const compact = compactSlug(conceptId);
  for (const [key, href] of index.conceptByKey) {
    const colon = key.indexOf(":");
    if (colon === -1) {
      continue;
    }
    const file = key.slice(0, colon);
    const id = key.slice(colon + 1);
    if (file !== basename) {
      continue;
    }
    if (id === conceptId || compactSlug(id) === compact) {
      return href;
    }
  }
  return undefined;
}

function resolveConceptHrefGlobal(
  index: NoteHrefIndex,
  conceptId: string,
  preferredBasenames: readonly string[],
): string | undefined {
  const compact = compactSlug(conceptId);
  for (const preferred of preferredBasenames) {
    const hit = resolveConceptInBasename(index, preferred, conceptId);
    if (hit) {
      return hit;
    }
  }

  const matches =
    index.conceptsById.get(conceptId) ??
    [...index.conceptsById.entries()].find(
      ([id]) => compactSlug(id) === compact,
    )?.[1];

  if (!matches?.length) {
    return undefined;
  }
  for (const preferred of preferredBasenames) {
    const pick = matches.find((item) => item.basename === preferred);
    if (pick) {
      return pick.href;
    }
  }
  return matches.length === 1 ? matches[0]!.href : undefined;
}

function resolveConceptHref(
  index: NoteHrefIndex,
  basename: string,
  aliasBasename: string,
  options: HrefForFileOptions,
): string | undefined {
  const conceptId = conceptIdFromFragment(options.linkText, options.hash);
  if (!conceptId) {
    return undefined;
  }
  const hit =
    resolveConceptInBasename(index, aliasBasename, conceptId) ??
    resolveConceptInBasename(index, basename, conceptId);
  if (hit) {
    return hit;
  }
  return resolveConceptHrefGlobal(index, conceptId, [aliasBasename, basename]);
}

/**
 * Resolve `12_topic_file.md` (optional legacy `#fragment`) to a handbook pathname.
 * Fragments are lookup hints only — returned hrefs never include `#`.
 */
export function hrefForFile(
  file: string,
  options: HrefForFileOptions = {},
): string | undefined {
  const locale = options.locale;
  if (!locale) {
    return undefined;
  }
  const index = indexByLocale.get(locale);
  if (!index) {
    return undefined;
  }

  const basename = normalizeBasename(file);
  const aliasBasename = resolveNoteBasenameAlias(
    basename,
    index.catalogBasenames,
  );
  const conceptHref = resolveConceptHref(
    index,
    basename,
    aliasBasename,
    options,
  );
  if (conceptHref) {
    return conceptHref;
  }
  return (
    index.topicByBasename.get(aliasBasename) ??
    index.topicByBasename.get(basename)
  );
}
