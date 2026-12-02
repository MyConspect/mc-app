"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";
import type { HandbookSection, SidebarRow } from "@/lib/nav/types";

function isFullyVisibleInScroller(
  element: HTMLElement,
  scroller: HTMLElement,
): boolean {
  const linkRect = element.getBoundingClientRect();
  const asideRect = scroller.getBoundingClientRect();
  return linkRect.top >= asideRect.top && linkRect.bottom <= asideRect.bottom;
}

export type SidebarScrollRefs = {
  asideRef: RefObject<HTMLDivElement | null>;
  activeRowRef: RefObject<HTMLAnchorElement | null>;
};

export function useSidebarScroll(
  refs: SidebarScrollRefs,
  rootSection: HandbookSection,
  pathname: string,
  visibleRows: SidebarRow[],
): void {
  const { asideRef, activeRowRef } = refs;
  const prevRootSectionRef = useRef(rootSection);

  useLayoutEffect(() => {
    if (prevRootSectionRef.current === rootSection) return;
    prevRootSectionRef.current = rootSection;
    asideRef.current?.scrollTo({ top: 0 });
  }, [rootSection, asideRef]);

  useLayoutEffect(() => {
    const link = activeRowRef.current;
    const aside = asideRef.current;
    if (!link || !aside) return;
    if (isFullyVisibleInScroller(link, aside)) return;
    link.scrollIntoView({ block: "nearest" });
  }, [pathname, visibleRows, asideRef, activeRowRef]);
}
