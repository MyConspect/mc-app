"use client";

import { useCallback, useSyncExternalStore } from "react";
import { ConceptDepthSwitch } from "@/components/handbook/concept-depth-switch";
import { ConceptTitleBar } from "@/components/handbook/concept-title-bar";
import { conceptDepthSwitchLabels } from "@/lib/i18n/conceptDepth";
import type { ContentLocale } from "@/lib/i18n/locales";
import type { ConceptPagerNeighbor } from "@/lib/nav/concept-pager";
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
    () => "quick",
  );
  const depth = showDepthSwitcher ? storedDepth : "quick";

  const onDepthChange = useCallback((nextDepth: ConceptDepth) => {
    writeConceptDepth(nextDepth);
  }, []);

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
      />
      <div dangerouslySetInnerHTML={{ __html: bodyHtml }} />
    </article>
  );
}
