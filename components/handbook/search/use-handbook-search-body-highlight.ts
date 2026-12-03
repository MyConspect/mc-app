"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, type RefObject } from "react";
import type { HandbookSearchMode } from "@/components/handbook/context/handbook-search-context";
import { normalizeSearchQuery } from "@/lib/nav/search-sidebar";
import type { ConceptDepth } from "@/lib/ui/concept-depth";
import {
  clearHandbookSearchHits,
  highlightHandbookSearchHits,
} from "@/lib/ui/highlight-text-nodes";

type UseHandbookSearchBodyHighlightOptions = {
  deferredQuery: string;
  mode: HandbookSearchMode;
  depth: ConceptDepth;
  bodyHtml: string;
};

export function useHandbookSearchBodyHighlight(
  bodyRef: RefObject<HTMLDivElement | null>,
  options: UseHandbookSearchBodyHighlightOptions,
): void {
  const pathname = usePathname();
  const { deferredQuery, mode, depth, bodyHtml } = options;
  const scrollKeyRef = useRef("");

  useLayoutEffect(() => {
    const root = bodyRef.current;
    if (!root) {
      return;
    }

    clearHandbookSearchHits(root);

    const normalized = normalizeSearchQuery(deferredQuery);
    const shouldHighlightBody = mode === "notes" || mode === "titles";

    if (!shouldHighlightBody) {
      return () => {
        clearHandbookSearchHits(root);
      };
    }

    if (normalized.length === 0) {
      scrollKeyRef.current = "";
      return () => {
        clearHandbookSearchHits(root);
      };
    }

    const matchCount = highlightHandbookSearchHits(root, deferredQuery);

    const scrollKey = `${pathname}\0${normalized}`;
    if (matchCount > 0 && scrollKey !== scrollKeyRef.current) {
      scrollKeyRef.current = scrollKey;
      const first = root.querySelector("mark.handbook-search-hit");
      first?.scrollIntoView({ block: "center", behavior: "smooth" });
    }

    return () => {
      clearHandbookSearchHits(root);
    };
  }, [bodyRef, bodyHtml, deferredQuery, depth, mode, pathname]);
}
