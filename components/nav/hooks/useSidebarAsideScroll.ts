"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { HANDBOOK_SIDEBAR_ID } from "@/constants";
import { isStackPathPinsViewport, sidebarFoldSettleMs } from "./useMdUp";
import { splitHref } from "@/lib/nav";
import {
  releaseSidebarPin,
  resetNavAsideScroll,
  restoreSidebarPin,
  scrollSidebarHit,
  shouldResetNavAsideScroll,
} from "../utils/sidebarPin";

/** Keeps aside scroll, pin restore, and active-row scrolling in one place. */
export function useSidebarAsideScroll({
  searching,
  pathname,
  hash,
  navRevision,
  firstHref,
  activeConceptId,
  highlightPathname,
}: {
  searching: boolean;
  pathname: string;
  hash: string;
  navRevision: string;
  firstHref: string | null;
  activeConceptId: string;
  highlightPathname: string;
}) {
  const wasSearching = useRef(false);
  const prevPathnameRef = useRef(pathname);
  const skipPinRestoreRef = useRef(false);

  useLayoutEffect(() => {
    if (searching) {
      if (!wasSearching.current) {
        resetNavAsideScroll();
      }
      wasSearching.current = true;
      return;
    }
    wasSearching.current = false;
    if (prevPathnameRef.current !== pathname) {
      const previous = prevPathnameRef.current;
      prevPathnameRef.current = pathname;
      if (shouldResetNavAsideScroll(previous, pathname)) {
        releaseSidebarPin();
        skipPinRestoreRef.current = true;
      }
      return;
    }
    if (!isStackPathPinsViewport()) {
      restoreSidebarPin();
    }
  }, [searching, navRevision, pathname, hash]);

  useEffect(() => {
    if (searching || isStackPathPinsViewport()) {
      return;
    }
    const frame = window.requestAnimationFrame(() => {
      if (!skipPinRestoreRef.current) {
        restoreSidebarPin();
      }
    });
    const foldSettleMs = sidebarFoldSettleMs(isStackPathPinsViewport());
    let later = 0;
    if (foldSettleMs > 0) {
      later = window.setTimeout(() => {
        if (skipPinRestoreRef.current) {
          skipPinRestoreRef.current = false;
          return;
        }
        restoreSidebarPin();
      }, foldSettleMs);
    }
    return () => {
      window.cancelAnimationFrame(frame);
      if (later) {
        window.clearTimeout(later);
      }
    };
  }, [navRevision, pathname, hash, searching]);

  useEffect(() => {
    if (!firstHref || searching) {
      return;
    }
    const nav = document.getElementById(HANDBOOK_SIDEBAR_ID);
    const hit = nav?.querySelector("[data-search-hit='true']");
    if (hit instanceof HTMLElement) {
      scrollSidebarHit(hit);
    }
  }, [firstHref, searching]);

  useEffect(() => {
    if (!activeConceptId || searching) {
      return;
    }
    const frame = window.requestAnimationFrame(() => {
      const nav = document.getElementById(HANDBOOK_SIDEBAR_ID);
      const hits = nav?.querySelectorAll(
        `[data-concept-id="${CSS.escape(activeConceptId)}"]`,
      );
      if (!hits) {
        return;
      }
      for (const hit of hits) {
        if (!(hit instanceof HTMLElement)) {
          continue;
        }
        const href = hit.getAttribute("href");
        if (!href || splitHref(href).pathname !== highlightPathname) {
          continue;
        }
        scrollSidebarHit(hit);
        break;
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [activeConceptId, highlightPathname, navRevision, searching]);
}
