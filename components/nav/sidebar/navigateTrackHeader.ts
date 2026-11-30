import { flushSync } from "react-dom";
import type { NavRootSectionId } from "@/lib/nav";
import type { NavLocation } from "../utils/location";
import type { TrackId } from "@/lib/catalog";
import { handbookLogicalPathname } from "@/lib/i18n/sectionPaths";
import { applySameDocumentHref } from "../utils/hash";
import { navigateHandbook, queueHandbookNavigate } from "../navigateHandbook";
import { closeNavSoon } from "../context/sidebarContext";

export type NavigateTrackHeaderArgs = {
  event: { preventDefault: () => void };
  onSectionHome: boolean;
  hasSidebarChildren: boolean;
  searching: boolean;
  trackOpen: boolean;
  onThisTrack: boolean;
  stackPathPins: boolean;
  navigateHref: string;
  committedPathname: string;
  rootSectionId: NavRootSectionId;
  trackId: TrackId;
  keepDrawerOpenOnTrackNav: boolean;
  onNavigate?: () => void;
  goToPath: (path: string) => void;
  toggleTrackId: (trackId: TrackId) => void;
  patchFold: (
    trackId: TrackId,
    patch: Partial<NavLocation>,
  ) => void;
  switchTrackForNav: (trackId: TrackId, location: NavLocation) => void;
  ensureTrackOpen: (trackId: TrackId) => void;
  seedFoldForNavigateHref: (href: string) => NavLocation;
};

const emptyFoldPatch: Partial<NavLocation> = {
  topicHref: null,
  subjectHref: null,
  clusterKey: null,
  sectionKey: null,
};

/** Track header click: fold drill, hub navigate, cross-track open. Returns true if handled. */
export function navigateTrackHeader(args: NavigateTrackHeaderArgs): boolean {
  const {
    event,
    onSectionHome,
    hasSidebarChildren,
    searching,
    trackOpen,
    onThisTrack,
    stackPathPins,
    navigateHref,
    committedPathname,
    trackId,
    keepDrawerOpenOnTrackNav,
    onNavigate,
    goToPath,
    toggleTrackId,
    patchFold,
    switchTrackForNav,
    ensureTrackOpen,
    seedFoldForNavigateHref,
  } = args;

  if (onSectionHome && hasSidebarChildren) {
    event.preventDefault();
    if (!searching) {
      const wasOpen = trackOpen;
      toggleTrackId(trackId);
      if (!wasOpen) {
        patchFold(trackId, emptyFoldPatch);
      }
    }
    return true;
  }
  if (!hasSidebarChildren) {
    onNavigate?.();
  }
  if (!searching && trackOpen && hasSidebarChildren) {
    event.preventDefault();
    const logicalCommitted = handbookLogicalPathname(committedPathname);
    const logicalNav = handbookLogicalPathname(navigateHref);
    const onTrackHub =
      logicalCommitted === logicalNav && window.location.hash === "";

    if (onTrackHub) {
      toggleTrackId(trackId);
      patchFold(trackId, emptyFoldPatch);
      return true;
    }

    if (onThisTrack) {
      patchFold(trackId, emptyFoldPatch);
      if (logicalCommitted === logicalNav && window.location.hash) {
        applySameDocumentHref(committedPathname, "", committedPathname);
      }
      navigateHandbook(navigateHref, committedPathname, goToPath);
      ensureTrackOpen(trackId);
      closeNavSoon(onNavigate, keepDrawerOpenOnTrackNav);
      return true;
    }

    toggleTrackId(trackId);
    patchFold(trackId, emptyFoldPatch);
    return true;
  }
  const onTrackHub =
    handbookLogicalPathname(committedPathname) ===
      handbookLogicalPathname(navigateHref) && window.location.hash === "";
  if (onTrackHub) {
    return false;
  }
  if (committedPathname === navigateHref && window.location.hash) {
    event.preventDefault();
    applySameDocumentHref(committedPathname, "", committedPathname);
    queueHandbookNavigate(navigateHref);
    closeNavSoon(onNavigate, keepDrawerOpenOnTrackNav);
    return true;
  }
  if (!onThisTrack && hasSidebarChildren) {
    const seed = seedFoldForNavigateHref(navigateHref);
    if (stackPathPins) {
      flushSync(() => {
        switchTrackForNav(trackId, seed);
      });
    } else {
      switchTrackForNav(trackId, seed);
    }
  }
  navigateHandbook(navigateHref, committedPathname, goToPath);
  if (onThisTrack && hasSidebarChildren) {
    ensureTrackOpen(trackId);
  }
  closeNavSoon(onNavigate, keepDrawerOpenOnTrackNav);
  return true;
}