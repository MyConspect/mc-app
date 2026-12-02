/**
 * Example: production-shaped nav + search.
 *
 * **Step 1** — Parse mc-content (concepts, search text).
 * **Step 2** — Catalog from conspect (tracks, subjects, slugs, localized titles).
 * **Step 3** — Build `SidebarRow[]` + `SearchHit[]` **per locale** at build time; runtime uses pathname only.
 */

import {
  buildChildrenIndex,
  sidebarChildrenIndexed,
} from "@/lib/nav/sidebar-index";
import type { SidebarRow } from "@/lib/nav/types";

// --- Inputs at build time (later: real lib/catalog + lib/parse) ---

export type CatalogTopic = {
  /** URL segment under `/conspect/` — from conspect layout. */
  track: string;
  /** Sidebar title for this track in the active locale build. */
  trackLabel: string;
  subject: string;
  slug: string;
  title: string;
};

export type ParsedConcept = {
  conceptSlug: string;
  title: string;
  /** Plain text for search (no markdown). */
  bodyText: string;
  /** Segments between subject hub and concept (full trail). */
  pathAncestry: string;
};

export type ParsedTopicFile = {
  catalogSlug: string;
  concepts: ParsedConcept[];
};

/** Catalog says what exists and how URLs are shaped. */
export const EXAMPLE_CATALOG_TOPICS: CatalogTopic[] = [
  {
    track: "frontend",
    trackLabel: "Frontend",
    subject: "core",
    slug: "core",
    title: "Core",
  },
];

/** Parser output from mc-content markdown. */
export const EXAMPLE_PARSED: ParsedTopicFile[] = [
  {
    catalogSlug: "core",
    concepts: [
      {
        conceptSlug: "dry",
        title: "DRY",
        bodyText: "Don't repeat yourself. One source of truth for knowledge.",
        pathAncestry: "work-principles/design-principles",
      },
      {
        conceptSlug: "kiss",
        title: "KISS",
        bodyText: "Keep it simple. Prefer the simplest design that works.",
        pathAncestry: "work-principles/design-principles",
      },
    ],
  },
];

// --- Outputs consumed by the app ---

export type NavNode = {
  id: string;
  label: string;
  href?: string;
  children?: NavNode[];
};

export type SearchHit = {
  id: string;
  title: string;
  href: string;
  snippet: string;
};

/** Pathname only — full trail under subject (extend with topic/group segments at build). */
export function conceptPath(
  topic: CatalogTopic,
  conceptSlug: string,
  /** Ancestor path segments between subject and concept, e.g. `work-principles/design-principles`. */
  ancestry = "",
): string {
  const base = subjectPath(topic);
  const trail = ancestry ? `/${ancestry.replace(/^\/+|\/+$/g, "")}` : "";
  return `${base}${trail}/${conceptSlug}`;
}

export function subjectPath(topic: CatalogTopic): string {
  return `/conspect/${topic.track}/${topic.subject}`;
}

/**
 * Build sidebar tree (approach 4). Same href rules as production lib/nav.
 */
export function buildNavTree(
  catalog: CatalogTopic[],
  parsed: ParsedTopicFile[],
): NavNode[] {
  const bySlug = new Map(parsed.map((p) => [p.catalogSlug, p]));

  return [
    {
      id: "conspect",
      label: "Conspect",
      children: groupByTrack(catalog, bySlug),
    },
  ];
}

function groupByTrack(
  catalog: CatalogTopic[],
  bySlug: Map<string, ParsedTopicFile>,
): NavNode[] {
  const tracks = new Map<string, NavNode>();
  for (const topic of catalog) {
    let track = tracks.get(topic.track);
    if (!track) {
      track = {
        id: `track-${topic.track}`,
        label: topic.trackLabel,
        children: [],
      };
      tracks.set(topic.track, track);
    }
    const parsedTopic = bySlug.get(topic.slug);
    const subjectNode: NavNode = {
      id: `subj-${topic.subject}`,
      label: topic.title,
      href: subjectPath(topic),
      children: parsedTopic?.concepts.map((c) => ({
        id: `concept-${c.conceptSlug}`,
        label: c.title,
        href: conceptPath(topic, c.conceptSlug, c.pathAncestry),
      })),
    };
    track.children!.push(subjectNode);
  }
  return [...tracks.values()];
}

/**
 * Flat search index at build time — filter in the client (fast, stable).
 */
export function buildSearchIndex(
  catalog: CatalogTopic[],
  parsed: ParsedTopicFile[],
): SearchHit[] {
  const bySlug = new Map(parsed.map((p) => [p.catalogSlug, p]));
  const hits: SearchHit[] = [];

  for (const topic of catalog) {
    const file = bySlug.get(topic.slug);
    if (!file) continue;
    for (const c of file.concepts) {
      hits.push({
        id: `${topic.slug}-${c.conceptSlug}`,
        title: c.title,
        href: conceptPath(topic, c.conceptSlug, c.pathAncestry),
        snippet: c.bodyText.slice(0, 120),
      });
    }
  }
  return hits;
}

/** Client-side search: O(n) scan — fine for thousands of rows; index is prebuilt. */
export function searchCorpus(
  hits: SearchHit[],
  query: string,
  limit = 20,
): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return hits
    .filter(
      (h) =>
        h.title.toLowerCase().includes(q) ||
        h.snippet.toLowerCase().includes(q),
    )
    .slice(0, limit);
}

// --- Example run (import in dev or a one-off script) ---

export const EXAMPLE_NAV = buildNavTree(EXAMPLE_CATALOG_TOPICS, EXAMPLE_PARSED);

export const EXAMPLE_SEARCH_INDEX = buildSearchIndex(
  EXAMPLE_CATALOG_TOPICS,
  EXAMPLE_PARSED,
);

/** `searchCorpus(EXAMPLE_SEARCH_INDEX, "simple")` → KISS full href under `…/design-principles/kiss`. */

// --- How UI wires it (pseudo) ---

export type HandbookChromeProps = {
  nav: NavNode[];
  searchIndex: SearchHit[];
  pathname: string;
};

export function describeChromeUsage(props: HandbookChromeProps): string {
  return [
    "Sidebar: render `props.nav` recursively; `href` rows are links.",
    `Active row: node.href === props.pathname (full trail, e.g. …/design-principles/dry).`,
    "Search box: on input, `searchCorpus(props.searchIndex, query)`; show hit.href + title.",
    "Breadcrumbs: walk pathname segments; labels from nav tree lookup — same data as sidebar.",
  ].join(" ");
}

/** Convert flat fixture list to NavNode[] for UI prototyping (optional). */
export function navTreeFromFlatFixture(nodes: SidebarRow[]): NavNode[] {
  const childIndex = buildChildrenIndex(nodes);

  function toTree(parentId: string | null): NavNode[] {
    return sidebarChildrenIndexed(childIndex, parentId).map((n) => ({
      id: n.id,
      label: n.label,
      href: n.href,
      children: sidebarChildrenIndexed(childIndex, n.id).length
        ? toTree(n.id)
        : undefined,
    }));
  }

  return toTree(null);
}
