"use client";

import type { TrackId } from "@/lib/catalog";
import {
  useScopedSidebarFold,
  useSidebarActive,
  useSidebarChrome,
  useSidebarHighlight,
} from "../context/sidebarContext";
import type { NavLocation } from "../utils/location";

/** Per-track nav inputs shared by subject/cluster/topic rows. */
export type NavRowSnapshot = {
  highlightPathname: string;
  committedPathname: string;
  navCommittedPath: string;
  stackPathPins: boolean;
  routeTrackId: TrackId | null;
  activeConceptId: string;
  searching: boolean;
  first: { pathname: string; hash: string } | null;
  goToPath: (path: string) => void;
  onNavigate?: () => void;
  query: string;
  trackFold: NavLocation;
  patchFold: (trackId: TrackId, patch: Partial<NavLocation>) => void;
};

export function useNavRowSnapshot(trackId: TrackId): NavRowSnapshot {
  const {
    query,
    pathname: highlightPathnameFromChrome,
    committedPathname,
    searching,
    first,
    goToPath,
    onNavigate,
  } = useSidebarChrome();
  const navCommittedPath =
    committedPathname ||
    highlightPathnameFromChrome ||
    (typeof window !== "undefined" ? window.location.pathname : "/");
  const { highlightPathname, stackPathPins, routeTrackId } =
    useSidebarHighlight();
  const { activeConceptId } = useSidebarActive();
  const { fold, patchFold } = useScopedSidebarFold();
  return {
    highlightPathname,
    committedPathname: committedPathname || highlightPathnameFromChrome || "/",
    navCommittedPath,
    stackPathPins,
    routeTrackId,
    activeConceptId,
    searching,
    first,
    goToPath,
    onNavigate,
    query,
    trackFold: fold(trackId),
    patchFold,
  };
}