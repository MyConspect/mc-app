import { handbookLogicalPathname } from "@/lib/i18n/sectionPaths";

/** Track id from the URL when optimistic nav was queued (cross-track stale pending guard). */
let pendingDepartureTrack: string | null = null;

export function trackSegmentFromHandbookPath(pathname: string): string | null {
  const logical = handbookLogicalPathname(pathname);
  const segments = logical.split("/").filter(Boolean);
  return segments[1] ?? null;
}

export function setPendingDepartureTrack(track: string | null): void {
  pendingDepartureTrack = track;
}

export function getPendingDepartureTrack(): string | null {
  return pendingDepartureTrack;
}

export function clearPendingDepartureTrack(): void {
  pendingDepartureTrack = null;
}
