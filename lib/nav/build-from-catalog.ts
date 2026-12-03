import { catalogLabel } from "@/lib/catalog";
import type { CatalogNode } from "@/lib/catalog/types";
import {
  materializeSidebarRows,
  type SidebarRowDraft,
} from "@/lib/nav/build-sidebar-rows";
import {
  buildChildrenIndex,
  countDescendantConcepts,
  sidebarChildrenIndexed,
} from "@/lib/nav/sidebar-index";
import { slugify } from "@/lib/nav/slug";
import type { NoteSearchEntry } from "@/lib/nav/search-sidebar";
import type { ContentLocale } from "@/lib/i18n/locales";
import type { SidebarRow } from "@/lib/nav/types";
import type { ParsedTopic } from "@/lib/parse/parse";

export type HandbookPage = {
  href: string;
  title: string;
  html: string;
};

export type CatalogNavBuild = {
  rows: SidebarRow[];
  pages: HandbookPage[];
  pageByHref: Map<string, HandbookPage>;
  getNoteSearch: () => readonly NoteSearchEntry[];
};

/** Study `##` titles like `1. Foundations` — drop ordinal prefix in nav labels only. */
function sidebarGroupLabel(group: string): string {
  return group.replace(/^\d+\.\s*/, "");
}

/** Hub topic files — catalog children only; no parse concept rows. */
function noteBodyBlob(searchText?: string): string {
  return (searchText ?? "").toLowerCase().replace(/\s+/g, " ").trim();
}

function noteSearchBlob(title: string, searchText?: string): string {
  const titleBlob = title.toLowerCase().replace(/\s+/g, " ").trim();
  const bodyBlob = noteBodyBlob(searchText);
  return bodyBlob.length === 0 ? titleBlob : `${titleBlob} ${bodyBlob}`.trim();
}

function isCatalogHubMarkdown(
  markdownBasename: string | undefined,
  catalogSegment?: string,
): boolean {
  if (markdownBasename === undefined) {
    return false;
  }
  if (markdownBasename.endsWith("_hub")) {
    return true;
  }
  return catalogSegment === "angular-hub";
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function childLinksHtml(
  children: SidebarRow[],
  childIndex: Map<string | null, SidebarRow[]>,
): string {
  if (children.length === 0) {
    return `<p class="text-sm text-muted-foreground">No topics yet.</p>`;
  }
  const items = children
    .map((child) => {
      const qty = countDescendantConcepts(childIndex, child.id);
      const qtyHtml =
        qty > 0 ? `<span class="handbook-hub-qty"> (${qty})</span>` : "";
      return `<li><a class="handbook-hub-link" href="${escapeHtml(child.href)}">${escapeHtml(child.label)}${qtyHtml}</a></li>`;
    })
    .join("");
  return `<ul class="handbook-hub-list not-prose mt-1 list-disc space-y-1 pl-5 text-base leading-snug">${items}</ul>`;
}

function hubHtml(
  title: string,
  children: SidebarRow[],
  childIndex: Map<string | null, SidebarRow[]>,
): string {
  return `<article><h1>${escapeHtml(title)}</h1>${childLinksHtml(children, childIndex)}</article>`;
}

/** Topic hub heading: catalog `row.label`, not necessarily markdown file `#` title. */
export function topicHtml(
  topic: ParsedTopic,
  children: SidebarRow[],
  childIndex: Map<string | null, SidebarRow[]>,
  heading?: string,
): string {
  const title = heading ?? topic.title;
  return `<article><h1>${escapeHtml(title)}</h1>${childLinksHtml(children, childIndex)}</article>`;
}

export function conceptBodyShellHtml(bodyHtml: string): string {
  return `<div class="concept-detail-body-scroll"><div class="concept-body concept-body--detail-top">${bodyHtml}</div></div>`;
}

export function conceptHtml(title: string, bodyHtml: string): string {
  return `<article class="concept-detail-article"><h1>${escapeHtml(title)}</h1>${conceptBodyShellHtml(bodyHtml)}</article>`;
}

/** Notes search corpus — outline `searchText` only (no full concept render). */
export function buildNoteSearchEntries(
  rows: readonly SidebarRow[],
  parsedByBasename: Map<string, ParsedTopic>,
): NoteSearchEntry[] {
  const noteSearch: NoteSearchEntry[] = [];
  for (const row of rows) {
    const match = /^concept:([^:]+):(.+)$/.exec(row.id);
    if (!match) {
      continue;
    }
    const basename = match[1]!;
    const conceptId = match[2]!;
    const parsed = parsedByBasename.get(basename);
    const concept = parsed?.concepts.find((c) => c.id === conceptId);
    if (!concept) {
      continue;
    }
    const title = concept.titleSearchText?.trim() || concept.title;
    noteSearch.push({
      rowId: row.id,
      href: row.href,
      section: row.section,
      blob: noteSearchBlob(title, concept.searchText),
      bodyBlob: noteBodyBlob(concept.searchText),
    });
  }
  return noteSearch;
}

export function buildSidebarFromCatalog(
  catalog: CatalogNode[],
  parsedByBasename: Map<string, ParsedTopic>,
  locale: ContentLocale,
): CatalogNavBuild {
  const drafts: SidebarRowDraft[] = [];
  const pages: HandbookPage[] = [];
  const ordered = [...catalog].sort((a, b) => a.step - b.step);

  for (const node of ordered) {
    let label = catalogLabel(node.label, locale);
    if (node.markdownBasename) {
      const parsed = parsedByBasename.get(node.markdownBasename);
      if (parsed?.title && node.id.startsWith("subj:")) {
        label = parsed.title;
      }
    }

    drafts.push({
      id: node.id,
      step: node.step,
      label,
      parentId: node.parentId,
      section: node.section,
      segment: node.segment,
    });

    if (
      node.markdownBasename &&
      !isCatalogHubMarkdown(node.markdownBasename, node.segment)
    ) {
      const parsed = parsedByBasename.get(node.markdownBasename);
      if (!parsed) {
        throw new Error(
          `buildSidebarFromCatalog: missing parse for ${node.markdownBasename}`,
        );
      }

      const groupRowId = new Map<string, string>();
      for (const concept of parsed.concepts) {
        const groupSlug = concept.group ? slugify(concept.group) : null;
        let parentId = node.id;

        if (groupSlug) {
          let groupId = groupRowId.get(groupSlug);
          if (!groupId) {
            groupId = `grp:${node.id}:${groupSlug}`;
            groupRowId.set(groupSlug, groupId);
            drafts.push({
              id: groupId,
              step: 4,
              label: sidebarGroupLabel(concept.group!),
              parentId: node.id,
              section: node.section,
              segment: groupSlug,
            });
          }
          parentId = groupId;
        }

        drafts.push({
          id: `concept:${node.markdownBasename}:${concept.id}`,
          step: 5,
          label: concept.title,
          parentId,
          section: node.section,
          segment: concept.id,
        });
      }
    }
  }

  const rows = materializeSidebarRows(drafts);
  const rowById = new Map(rows.map((row) => [row.id, row]));
  const childIndex = buildChildrenIndex(rows);

  function childrenOf(id: string): SidebarRow[] {
    return sidebarChildrenIndexed(childIndex, id);
  }

  for (const node of ordered) {
    const row = rowById.get(node.id);
    if (!row) {
      continue;
    }
    if (node.markdownBasename) {
      const parsed = parsedByBasename.get(node.markdownBasename);
      if (parsed) {
        const kids = childrenOf(node.id);
        const html = isCatalogHubMarkdown(node.markdownBasename, node.segment)
          ? hubHtml(row.label, kids, childIndex)
          : topicHtml(parsed, kids, childIndex, row.label);
        pages.push({
          href: row.href,
          title: row.label,
          html,
        });
      }
    } else {
      const kids = childrenOf(node.id);
      let title = row.label;
      let html = hubHtml(row.label, kids, childIndex);
      if (kids.length === 1) {
        const loneKid = kids[0];
        // Keep subject hub when the only child is still a sidebar cluster row.
        if (!loneKid.id.startsWith("clu:")) {
          const loneChild = ordered.find((n) => n.id === loneKid.id);
          if (loneChild?.markdownBasename) {
            const parsed = parsedByBasename.get(loneChild.markdownBasename);
            const childRow = rowById.get(loneChild.id);
            if (parsed && childRow) {
              title = childRow.label;
              html = topicHtml(
                parsed,
                childrenOf(loneChild.id),
                childIndex,
                childRow.label,
              );
            }
          }
        }
      }
      pages.push({
        href: row.href,
        title,
        html,
      });
    }
  }

  for (const draft of drafts) {
    const row = rowById.get(draft.id);
    if (!row) {
      continue;
    }
    if (draft.id.startsWith("grp:")) {
      pages.push({
        href: row.href,
        title: draft.label,
        html: hubHtml(draft.label, childrenOf(draft.id), childIndex),
      });
      continue;
    }

    const match = /^concept:([^:]+):(.+)$/.exec(draft.id);
    if (!match) {
      continue;
    }
    const basename = match[1];
    const conceptId = match[2];
    const parsed = parsedByBasename.get(basename);
    const concept = parsed?.concepts.find((c) => c.id === conceptId);
    if (!concept) {
      continue;
    }
    pages.push({
      href: row.href,
      title: concept.title,
      html: conceptHtml(concept.title, concept.html),
    });
  }

  const pageByHref = new Map(pages.map((page) => [page.href, page]));
  let noteSearchMemo: NoteSearchEntry[] | undefined;
  const getNoteSearch = (): readonly NoteSearchEntry[] => {
    noteSearchMemo ??= buildNoteSearchEntries(rows, parsedByBasename);
    return noteSearchMemo;
  };
  return { rows, pages, pageByHref, getNoteSearch };
}
