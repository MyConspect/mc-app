import type { NavNode, SearchHit } from "../example-production-pipeline";

/**
 * Shape sketches + production steps. Full builder: `../example-production-pipeline.ts`.
 *
 * ## Production (3 steps)
 *
 * 1. **Parse** mc-content → concepts + plain text for search.
 * 2. **Catalog** → typed tracks, subjects, pathname slugs.
 * 3. **Build** nav tree + search index; **runtime** = pathname match only (no hash). **Full-trail** `href`s only.
 *
 * **Fixtures:** `sidebar-test-data.ts` uses `step` 0–5 instead of named kinds.
 *
 * Below: older shape comparisons (1–5) kept as notes while rebuilding UI.
 */

/**
 * 1. Kinds + flat parentId (see sidebar-test-data.ts)
 *
 * + Clear UI rules per kind; easy flat list for tests.
 * − Manual parentId; duplicates catalog + mc-content.
 */

// --- 1. Kinds + flat parentId ---

export type KindNode = {
  id: string;
  step: 0 | 1 | 2 | 3 | 4 | 5;
  label: string;
  parentId: string | null;
  href?: string;
};

export const EXAMPLE_KINDS_FLAT: KindNode[] = [
  { id: "s1", step: 0, label: "Conspect", parentId: null },
  { id: "t1", step: 1, label: "Frontend", parentId: "s1" },
  {
    id: "j1",
    step: 2,
    label: "Core",
    parentId: "t1",
    href: "/conspect/frontend/core",
  },
  {
    id: "c1",
    step: 5,
    label: "DRY",
    parentId: "j1",
    href: "/conspect/frontend/core/dry",
  },
];

/**
 * 2. One shape + depth only
 *
 * + Smaller type; indent from depth.
 * − Leaf vs hub needs extra flags; still fixture data.
 */

// --- 2. Depth + flat parentId ---

export type DepthNode = {
  id: string;
  label: string;
  depth: number;
  href?: string;
  parentId: string | null;
};

export const EXAMPLE_DEPTH_FLAT: DepthNode[] = [
  { id: "s1", label: "Conspect", depth: 0, parentId: null },
  { id: "t1", label: "Frontend", depth: 1, parentId: "s1" },
  {
    id: "j1",
    label: "Core",
    depth: 2,
    parentId: "t1",
    href: "/conspect/frontend/core",
  },
  {
    id: "c1",
    label: "DRY",
    depth: 3,
    parentId: "j1",
    href: "/conspect/frontend/core/dry",
  },
];

/**
 * 3. Nested children[] tree
 *
 * + Natural for recursive sidebar React.
 * − Hard to flatten for search; usually **output** of (4), not hand-written long term.
 */

// --- 3. Nested children[] ---

export type TreeNode = {
  id: string;
  label: string;
  href?: string;
  children?: TreeNode[];
};

export const EXAMPLE_NESTED_TREE: TreeNode = {
  id: "conspect",
  label: "Conspect",
  children: [
    {
      id: "frontend",
      label: "Frontend",
      children: [
        {
          id: "core",
          label: "Core",
          href: "/conspect/frontend/core",
          children: [
            {
              id: "wp",
              label: "Work Principles",
              href: "/conspect/frontend/core/work-principles",
              children: [
                {
                  id: "design",
                  label: "Design principles",
                  href: "/conspect/frontend/core/work-principles/design-principles",
                  children: [
                    {
                      id: "dry",
                      label: "DRY",
                      href: "/conspect/frontend/core/work-principles/design-principles/dry",
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};

/**
 * 4. Catalog + parse merge (production **builder**)
 *
 * + mc-content → parse; catalog → slugs/order; one pipeline at build time.
 * + Also emits search corpus (same hrefs as nav).
 * − Builder encodes hub/group rules once in `lib/nav`.
 */

// --- 4. Catalog + parse → rows / tree (minimal sketch) ---

export type CatalogRef = { slug: string; title: string; parent?: string };

export type ParsedTopic = {
  file: string;
  concepts: { id: string; title: string }[];
};

export function exampleBuildSidebarRows(
  catalog: CatalogRef[],
  parsed: Record<string, ParsedTopic>,
): { label: string; href: string }[] {
  const rows: { label: string; href: string }[] = [];
  for (const item of catalog) {
    const topic = parsed[item.slug];
    rows.push({
      label: item.title,
      href: `/conspect/${item.slug.replace(/\./g, "/")}`,
    });
    if (topic) {
      for (const c of topic.concepts) {
        rows.push({
          label: c.title,
          href: `${rows[rows.length - 1].href}/${c.id}`,
        });
      }
    }
  }
  return rows;
}

export const EXAMPLE_CATALOG: CatalogRef[] = [
  { slug: "frontend", title: "Frontend" },
  { slug: "frontend.core", title: "Core", parent: "frontend" },
];

export const EXAMPLE_PARSED: Record<string, ParsedTopic> = {
  "frontend.core": {
    file: "0_core.md",
    concepts: [{ id: "dry", title: "DRY" }],
  },
};

/**
 * 5. Pathname only (production **runtime** with 4)
 *
 * + Active row = `node.href === pathname`.
 * + Breadcrumbs = walk pathname prefixes, resolve label from (4) tree.
 * − Does not list the sidebar alone — needs data from (4).
 */

// --- 5. Path trail + active pathname ---

export type PathSegment = { segment: string; label: string };

export const EXAMPLE_PATH_TRAIL: PathSegment[] = [
  { segment: "conspect", label: "Conspect" },
  { segment: "frontend", label: "Frontend" },
  { segment: "core", label: "Core" },
  { segment: "work-principles", label: "Work Principles" },
  { segment: "design-principles", label: "Design principles" },
  { segment: "dry", label: "DRY" },
];

export const EXAMPLE_ACTIVE = {
  pathname: "/conspect/frontend/core/work-principles/design-principles/dry",
  label: "DRY",
};

/** Walk tree from (3)/(4) output; used by (5) at runtime. */
export function findTreeNodeByHref(
  nodes: TreeNode[],
  pathname: string,
): TreeNode | undefined {
  for (const node of nodes) {
    if (node.href === pathname) return node;
    if (node.children) {
      const hit = findTreeNodeByHref(node.children, pathname);
      if (hit) return hit;
    }
  }
  return undefined;
}

/**
 * 4 + 5 combined (production pattern)
 *
 * Build once → nav tree + search index. UI only reads pathname.
 *
 * ```ts
 * import {
 *   EXAMPLE_NAV,
 *   EXAMPLE_SEARCH_INDEX,
 *   searchCorpus,
 * } from "../example-production-pipeline";
 * import { demonstrateFourPlusFive } from "./shape-examples";
 *
 * demonstrateFourPlusFive(EXAMPLE_NAV, EXAMPLE_SEARCH_INDEX,
 *   "/conspect/frontend/core/work-principles/design-principles/dry");
 * ```
 */

export function flattenNavWithHref(
  nodes: NavNode[],
  acc: NavNode[] = [],
): NavNode[] {
  for (const node of nodes) {
    if (node.href) acc.push(node);
    if (node.children) flattenNavWithHref(node.children, acc);
  }
  return acc;
}

export function findNavByPathname(
  nodes: NavNode[],
  pathname: string,
): NavNode | undefined {
  return flattenNavWithHref(nodes).find((n) => n.href === pathname);
}

export function breadcrumbLabelsFromPathname(
  nodes: NavNode[],
  pathname: string,
): { label: string; href: string }[] {
  const parts = pathname.split("/").filter(Boolean);
  const crumbs: { label: string; href: string }[] = [];
  for (let i = 1; i <= parts.length; i++) {
    const prefix = `/${parts.slice(0, i).join("/")}`;
    const node = findNavByPathname(nodes, prefix);
    if (node?.href) crumbs.push({ label: node.label, href: node.href });
  }
  return crumbs;
}

export type FourPlusFiveDemo = {
  active: NavNode | undefined;
  breadcrumbs: { label: string; href: string }[];
  searchHits: SearchHit[];
};

/** Shows how (4) data + (5) pathname drive sidebar, crumbs, search. */
export function demonstrateFourPlusFive(
  nav: NavNode[],
  searchIndex: SearchHit[],
  pathname: string,
  query?: string,
): FourPlusFiveDemo {
  const searchHits = query
    ? searchIndex.filter(
        (h) =>
          h.title.toLowerCase().includes(query.toLowerCase()) ||
          h.snippet.toLowerCase().includes(query.toLowerCase()),
      )
    : [];
  return {
    active: findNavByPathname(nav, pathname),
    breadcrumbs: breadcrumbLabelsFromPathname(nav, pathname),
    searchHits,
  };
}
