import { isTrackId } from "@/lib/catalog";
import { handbookLogicalPathname } from "@/lib/i18n/sectionPaths";
import { sameHandbookTopicPath } from "@/lib/nav/conceptPath";
import { hashIdFrom } from "@/lib/nav/navUtils";
import { getPendingDepartureTrack } from "./handbookPending";
import { inferNavRootSection } from "./sections";
import { readPersistedNavRootSection } from "./rootSectionPreference";

function trackRelativeSegments(pathname: string): readonly string[] {
  const segments = handbookLogicalPathname(pathname).split("/").filter(Boolean);
  return segments.slice(1);
}

function isCrossTrackNav(committed: string, pending: string): boolean {
  const committedTrack = trackRelativeSegments(committed)[0];
  const pendingTrack = trackRelativeSegments(pending)[0];
  return (
    committedTrack !== undefined &&
    pendingTrack !== undefined &&
    committedTrack !== pendingTrack
  );
}

/** First handbook track segment (`frontend`, `backend`, …) for committed vs pending paths. */
export function pendingNavSharesTrack(
  committedPathname: string,
  pendingPathname: string,
): boolean {
  const committedTrack = trackRelativeSegments(committedPathname)[0];
  const pendingTrack = trackRelativeSegments(pendingPathname)[0];
  return (
    committedTrack !== undefined &&
    pendingTrack !== undefined &&
    committedTrack === pendingTrack
  );
}

/**
 * Hash for fold sync / activeConceptId while pending navigation is in flight.
 * Cross-track hops must not reuse the committed `#concept` (e.g. Frontend → Backend).
 */
export function handbookNavHashForOpenState(
  committedPathname: string,
  committedHash: string,
  pendingPathname: string,
  pendingHash: string,
  usePending: boolean,
): string {
  if (!usePending) {
    return committedHash;
  }
  if (hashIdFrom(pendingHash).length > 0) {
    return pendingHash;
  }
  if (pendingNavSharesTrack(committedPathname, pendingPathname)) {
    return committedHash;
  }
  return "";
}

/** Subject hub click still showing a topic URL under that subject (sibling cluster/topic). */
function isStaleSubjectHubPending(committed: string, pending: string): boolean {
  const pendingSegments = trackRelativeSegments(pending);
  const committedSegments = trackRelativeSegments(committed);
  if (pendingSegments.length !== 2 || committedSegments.length <= 2) {
    return false;
  }
  return (
    pendingSegments[0] === committedSegments[0] &&
    pendingSegments[1] === committedSegments[1]
  );
}

/** Keep optimistic pending href for sidebar highlights while route catches up. */
export function shouldUsePendingNavPath(
  committedPath: string,
  pendingPath: string,
): boolean {
  if (!pendingPath) {
    return false;
  }
  const committed = handbookLogicalPathname(committedPath);
  const pending = handbookLogicalPathname(pendingPath);
  if (isCrossTrackNav(committed, pending)) {
    const departureTrack = getPendingDepartureTrack();
    if (departureTrack) {
      const committedTrack = trackRelativeSegments(committed)[0];
      return committedTrack === departureTrack;
    }
    return true;
  }
  if (committed === pending) {
    return true;
  }
  if (sameHandbookTopicPath(committed, pending)) {
    return true;
  }
  /** Optimistic highlight while navigating deeper than the current URL. */
  if (pending.startsWith(`${committed}/`)) {
    return true;
  }
  /** Navigating up to a track or subject hub — highlight the pending target unless the subject hub is stale. */
  if (committed.startsWith(`${pending}/`)) {
    if (isStaleSubjectHubPending(committed, pending)) {
      return false;
    }
    const pendingSegments = trackRelativeSegments(pending);
    if (pendingSegments.length === 1 && isTrackId(pendingSegments[0]!)) {
      return true;
    }
    if (pendingSegments.length === 2) {
      return true;
    }
    return false;
  }
  const persistedTab = readPersistedNavRootSection();
  const pendingSection = inferNavRootSection(pendingPath);
  const committedSection = inferNavRootSection(committedPath);
  return (
    persistedTab !== null &&
    pendingSection === persistedTab &&
    pendingSection !== committedSection
  );
}
