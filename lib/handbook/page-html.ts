import { markdownBasenameForCluster } from "@/lib/catalog/cluster-topic-files";
import type { ContentLocale } from "@/lib/i18n/locales";
import {
  conceptBodyShellHtml,
  conceptHtml,
  topicHtml,
} from "@/lib/nav/build-from-catalog";
import { getHandbookNav } from "@/lib/nav/build-nav-for-locale";
import {
  buildChildrenIndex,
  findRowByHref,
  sidebarChildrenIndexed,
} from "@/lib/nav/sidebar-index";
import { parseConceptRowId } from "@/lib/nav/row-id";
import type { SidebarRow } from "@/lib/nav/types";
import { conceptShowsDepthSwitcher } from "@/lib/parse/concept-depth-visibility";
import { loadParsedConcept, loadParsedTopic } from "@/lib/parse";

function basenameForRow(row: SidebarRow): string | undefined {
  const concept = parseConceptRowId(row.id);
  if (concept) {
    return concept.basename;
  }
  const clusterMatch = /^clu:([^:]+):([^:]+):([^:]+)$/.exec(row.id);
  if (clusterMatch) {
    return markdownBasenameForCluster(
      clusterMatch[1],
      clusterMatch[2],
      clusterMatch[3],
    );
  }
  return undefined;
}

export type HandbookConceptPage = {
  title: string;
  bodyHtml: string;
  showDepthSwitcher: boolean;
};

export async function getHandbookConceptPage(
  pathname: string,
  locale: ContentLocale,
): Promise<HandbookConceptPage | null> {
  const nav = getHandbookNav(locale);
  const row = findRowByHref(nav.rows, pathname);
  if (!row) {
    return null;
  }

  const conceptRef = parseConceptRowId(row.id);
  if (!conceptRef) {
    return null;
  }

  const concept = await loadParsedConcept(
    conceptRef.basename,
    conceptRef.conceptId,
    locale,
  );
  if (!concept) {
    return null;
  }

  const bodyHtml = conceptBodyShellHtml(concept.html);
  return {
    title: concept.title,
    bodyHtml,
    showDepthSwitcher: conceptShowsDepthSwitcher(
      bodyHtml,
      concept.hasOptionalDepth,
    ),
  };
}

export async function getHandbookPageHtml(
  pathname: string,
  locale: ContentLocale,
): Promise<string | null> {
  const nav = getHandbookNav(locale);
  const fallback = nav.pageByHref.get(pathname)?.html ?? null;
  const row = findRowByHref(nav.rows, pathname);
  if (!row) {
    return fallback;
  }

  const basename = basenameForRow(row);
  if (!basename) {
    return fallback;
  }

  const conceptRef = parseConceptRowId(row.id);
  if (conceptRef) {
    const concept = await loadParsedConcept(
      conceptRef.basename,
      conceptRef.conceptId,
      locale,
    );
    if (!concept) {
      return fallback;
    }
    return conceptHtml(concept.title, concept.html);
  }

  if (fallback) {
    return fallback;
  }

  const parsed = await loadParsedTopic(basename, locale);
  const childIndex = buildChildrenIndex(nav.rows);
  const children = sidebarChildrenIndexed(childIndex, row.id);
  return topicHtml(parsed, children, childIndex, row.label);
}
