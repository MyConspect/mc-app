import type { TrackId } from "@/lib/catalog";
import { isActiveHref } from "../utils/location/active";

/** Rows under another open track must not inherit path yellow (browse-only drill). */
export function navHighlightOffRouteDrill(
  trackId: TrackId,
  routeTrackId: TrackId | null,
): boolean {
  return routeTrackId !== null && routeTrackId !== trackId;
}

/** Desktop: path/activeConcept must not expand nested folds on track hub or off-route browse. */
export function navFoldExpandFromPath(
  stackPathPins: boolean,
  trackId: TrackId,
  routeTrackId: TrackId | null,
  highlightPathname: string,
  trackHref: string,
): boolean {
  if (!stackPathPins) {
    return true;
  }
  if (navHighlightOffRouteDrill(trackId, routeTrackId)) {
    return false;
  }
  if (isActiveHref(highlightPathname, trackHref)) {
    return false;
  }
  return true;
}

export function navPathHighlightedForTrack(
  trackId: TrackId,
  routeTrackId: TrackId | null,
  highlighted: boolean,
  onPath: boolean,
  stackPathPins: boolean,
): boolean {
  if (navHighlightOffRouteDrill(trackId, routeTrackId)) {
    return false;
  }
  return navPathHighlighted(highlighted, onPath, stackPathPins);
}

export function navTrackSubjectPathHighlightForTrack(
  trackId: TrackId,
  routeTrackId: TrackId | null,
  highlighted: boolean,
  onPath: boolean,
  stackPathPins: boolean,
): boolean {
  if (navHighlightOffRouteDrill(trackId, routeTrackId)) {
    return false;
  }
  return navTrackSubjectPathHighlight(highlighted, onPath, stackPathPins);
}

/** Interview topic + section group + catalog section — mobile counts `onPath` like subject. */
export function navAncestorPathHighlightForTrack(
  trackId: TrackId,
  routeTrackId: TrackId | null,
  highlighted: boolean,
  onPath: boolean,
  stackPathPins: boolean,
): boolean {
  return navTrackSubjectPathHighlightForTrack(
    trackId,
    routeTrackId,
    highlighted,
    onPath,
    stackPathPins,
  );
}

/** Pin this row in the sticky path stack (ancestors only on desktop). */
export function navPathPinned(
  onPath: boolean,
  pinLeaf: boolean,
  stackPathPins: boolean,
): boolean {
  if (!onPath) {
    return false;
  }
  return stackPathPins || pinLeaf;
}

/** Like {@link navPathPinned} but never pins rows under an open off-route track. */
export function navPathPinnedForTrack(
  trackId: TrackId,
  routeTrackId: TrackId | null,
  onPath: boolean,
  pinLeaf: boolean,
  stackPathPins: boolean,
): boolean {
  if (navHighlightOffRouteDrill(trackId, routeTrackId)) {
    return false;
  }
  return navPathPinned(onPath, pinLeaf, stackPathPins);
}

/** Nested rows (cluster, topic fold, section, concept group): full pill when focused; path ancestors only on desktop stack. */
export function navPathHighlighted(
  highlighted: boolean,
  onPath: boolean,
  stackPathPins: boolean,
): boolean {
  return highlighted || (onPath && stackPathPins);
}

/**
 * Markdown / intro concept-group header: pill when the group hash is open,
 * not when a child concept path is active (desktop stack keeps rail via `data-nav-path`).
 */
export function navConceptGroupRowHighlight(
  groupFocused: boolean,
  descendantOnPath: boolean,
  stackPathPins: boolean,
): boolean {
  if (groupFocused) {
    return true;
  }
  return descendantOnPath && !stackPathPins;
}

/** Topic/topic-fold row: fold drill counts as focused; URL `active` always counts. */
export function navTopicRowFocusedHighlight(
  isHit: boolean,
  pageActive: boolean,
  topicDrillOpen: boolean,
): boolean {
  return isHit || pageActive || topicDrillOpen;
}

/** Track + subject rows: show on-path highlight on mobile too (parent of open leaf). */
export function navTrackSubjectPathHighlight(
  highlighted: boolean,
  onPath: boolean,
  _stackPathPins: boolean,
): boolean {
  void _stackPathPins;
  return highlighted || onPath;
}

/**
 * Subject hub only (<1024px): open cluster on-path gets a pill (desktop via
 * `onPath && stackPathPins`). Deep topic URLs stay leaf-only because `onHub` is false.
 */
export function navClusterSubjectHubMobileHighlight(
  onHub: boolean,
  clusterOpen: boolean,
  onPath: boolean,
  stackPathPins: boolean,
): boolean {
  if (stackPathPins) {
    return false;
  }
  return onHub && clusterOpen && onPath;
}

/** Track matches the route (or section-home drill on the opened track). */
export function navTrackRouteActive(
  routeTrackId: string | null,
  groupId: string,
  trackFocusedOnSectionHome: boolean,
): boolean {
  return groupId === routeTrackId || trackFocusedOnSectionHome;
}

/** Yellow track header + child rail (layer A — not nested row pills). */
export function navTrackChromeActive(
  groupId: TrackId,
  routeTrackId: TrackId | null,
  focusedOpenTrackId: TrackId | null,
  trackFocusedOnSectionHome: boolean,
): boolean {
  if (trackFocusedOnSectionHome && groupId === focusedOpenTrackId) {
    return true;
  }
  if (focusedOpenTrackId === groupId) {
    return true;
  }
  if (
    routeTrackId === groupId &&
    (focusedOpenTrackId === null || focusedOpenTrackId === routeTrackId)
  ) {
    return true;
  }
  return false;
}

/** Yellow child-list rail only when the route track's fold is open. */
export function navTrackPathRailActive(
  trackOpen: boolean,
  routeTrack: boolean,
): boolean {
  return trackOpen && routeTrack;
}

/** @deprecated Use navTrackRouteActive + navTrackPathRailActive */
export function navTrackPathChromeActive(
  trackOpen: boolean,
  onThisTrack: boolean,
  trackFocusedOnSectionHome: boolean,
): boolean {
  return navTrackPathRailActive(
    trackOpen,
    onThisTrack || trackFocusedOnSectionHome,
  );
}
