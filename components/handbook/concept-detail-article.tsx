"use client";

import {
  useCallback,
  useDeferredValue,
  useRef,
  useSyncExternalStore,
} from "react";
import { ConceptDepthSwitch } from "@/components/handbook/concept-depth-switch";
import { useHandbookSearch } from "@/components/handbook/context/handbook-search-context";
import { useHandbookSearchBodyHighlight } from "@/components/handbook/search/use-handbook-search-body-highlight";
import { ConceptTitleBar } from "@/components/handbook/concept-title-bar";
import { conceptDepthSwitchLabels } from "@/lib/i18n/conceptDepth";
import type { ContentLocale } from "@/lib/i18n/locales";
import type { ConceptPagerNeighbor } from "@/lib/nav/concept-pager";
import { normalizeSearchQuery } from "@/lib/nav/search-sidebar";
import {
  readConceptDepth,
  subscribeConceptDepth,
  writeConceptDepth,
  type ConceptDepth,
} from "@/lib/ui/concept-depth";

type ConceptDetailArticleProps = {
  title: string;
  bodyHtml: string;
  showDepthSwitcher: boolean;
  locale: ContentLocale;
  prev?: ConceptPagerNeighbor;
  next?: ConceptPagerNeighbor;
};

export function ConceptDetailArticle({
  title,
  bodyHtml,
  showDepthSwitcher,
  locale,
  prev,
  next,
}: ConceptDetailArticleProps) {
  const storedDepth = useSyncExternalStore(
    subscribeConceptDepth,
    readConceptDepth,
    (): ConceptDepth => "quick",
  );
  const depth: ConceptDepth = showDepthSwitcher ? storedDepth : "quick";
  const bodyRef = useRef<HTMLDivElement>(null);
  const { query, mode } = useHandbookSearch();
  const deferredQuery = useDeferredValue(query);

  useHandbookSearchBodyHighlight(bodyRef, {
    deferredQuery,
    mode,
    depth,
    bodyHtml,
  });

  const onDepthChange = useCallback((nextDepth: ConceptDepth) => {
    writeConceptDepth(nextDepth);
  }, []);

  const titleSearchHighlightQuery =
    mode === "titles" && normalizeSearchQuery(deferredQuery).length > 0
      ? deferredQuery
      : "";

  const depthLabels = conceptDepthSwitchLabels(locale);
  const depthSwitch = showDepthSwitcher ? (
    <ConceptDepthSwitch
      value={depth}
      labels={depthLabels}
      onChange={onDepthChange}
    />
  ) : null;

  return (
    <article
      className="concept-detail-article"
      {...(showDepthSwitcher ? { "data-concept-depth": depth } : {})}
    >
      <ConceptTitleBar
        title={title}
        prev={prev}
        next={next}
        leadingActions={depthSwitch}
        searchHighlightQuery={titleSearchHighlightQuery}
      />
      <div
        ref={bodyRef}
        className="concept-detail-body-scroll"
        dangerouslySetInnerHTML={{ __html: bodyHtml }}
      />
    </article>
  );
}
