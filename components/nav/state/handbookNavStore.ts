import { handbookLogicalPathname } from "@/lib/i18n/sectionPaths";
import { sameHandbookTopicPath } from "@/lib/nav/conceptPath";
import {
  clearPendingDepartureTrack,
  setPendingDepartureTrack,
  trackSegmentFromHandbookPath,
} from "@/lib/nav/handbookPending";
import { hashIdFrom } from "@/lib/nav/navUtils";

/** Optimistic route before Next.js commits pathname. */
export type HandbookPendingNav = {
  readonly pathname: string;
  readonly hash: string;
};

let pendingNav: HandbookPendingNav | null = null;
const pendingListeners = new Set<() => void>();

/** Client path ahead of Next.js `usePathname()` (same-topic concept soft nav). */
let clientPathname = "";
const clientPathListeners = new Set<() => void>();

function notifyPendingListeners() {
  for (const listener of pendingListeners) {
    listener();
  }
}

function notifyClientPathListeners() {
  for (const listener of clientPathListeners) {
    listener();
  }
}

export function subscribeClientPathname(onStoreChange: () => void): () => void {
  clientPathListeners.add(onStoreChange);
  return () => clientPathListeners.delete(onStoreChange);
}

export function getClientPathname(): string {
  return clientPathname;
}

export function getServerClientPathname(): string {
  return "";
}

export function setClientPathname(pathname: string): void {
  const next = handbookLogicalPathname(pathname);
  if (clientPathname === next) {
    return;
  }
  clientPathname = next;
  notifyClientPathListeners();
}

export function clearClientPathnameIfMatches(routerPathname: string): void {
  if (!clientPathname) {
    return;
  }
  if (handbookLogicalPathname(routerPathname) === clientPathname) {
    clientPathname = "";
    notifyClientPathListeners();
  }
}

export function clearClientPathname(): void {
  if (!clientPathname) {
    return;
  }
  clientPathname = "";
  notifyClientPathListeners();
}

/** Drop stale soft-nav path when the router commits a different handbook topic. */
export function reconcileClientPathWithRouter(routerPathname: string): void {
  if (!clientPathname) {
    return;
  }
  clearClientPathnameIfMatches(routerPathname);
  if (!clientPathname) {
    return;
  }
  const routerLogical = handbookLogicalPathname(routerPathname);
  if (routerLogical === clientPathname) {
    return;
  }
  if (!sameHandbookTopicPath(routerPathname, clientPathname)) {
    clearClientPathname();
  }
}

export function getPendingNav(): HandbookPendingNav | null {
  return pendingNav;
}

export function subscribePendingNav(onStoreChange: () => void): () => void {
  pendingListeners.add(onStoreChange);
  return () => pendingListeners.delete(onStoreChange);
}

export function getPendingPathname(): string {
  return pendingNav?.pathname ?? "";
}

export function getServerPendingPathname(): string {
  return "";
}

export function getPendingHash(): string {
  return pendingNav?.hash ?? "";
}

export function getServerPendingHash(): string {
  return "";
}

export function clearPendingNav(): void {
  if (!pendingNav) {
    return;
  }
  pendingNav = null;
  clearPendingDepartureTrack();
  notifyPendingListeners();
}

export function setPendingNav(
  pathname: string,
  hash: string,
  departurePathname?: string,
): void {
  if (
    pendingNav?.pathname === pathname &&
    hash === "" &&
    pendingNav.hash !== ""
  ) {
    return;
  }
  const departure = departurePathname?.length
    ? departurePathname
    : typeof window !== "undefined"
      ? window.location.pathname
      : "";
  setPendingDepartureTrack(
    departure ? trackSegmentFromHandbookPath(departure) : null,
  );
  if (
    clientPathname &&
    handbookLogicalPathname(pathname) !== clientPathname &&
    !sameHandbookTopicPath(clientPathname, pathname)
  ) {
    clearClientPathname();
  }
  pendingNav = { pathname, hash };
  notifyPendingListeners();
}

export function pendingPathMatches(pathA: string, pathB: string): boolean {
  return handbookLogicalPathname(pathA) === handbookLogicalPathname(pathB);
}

export function takePendingHashForPath(pathname: string): string | null {
  if (!pendingNav) {
    return null;
  }
  if (!pendingPathMatches(pendingNav.pathname, pathname)) {
    clearPendingNav();
    return null;
  }
  const { hash } = pendingNav;
  clearPendingNav();
  return hash;
}

/** Clear pending when router + hash align with policy from {@link shouldUsePendingNavPath}. */
export function syncPendingFromRouter(
  committedPathname: string,
  committedHash: string,
  pendingPathname: string,
  pendingHash: string,
  usePending: boolean,
): void {
  clearClientPathnameIfMatches(committedPathname);
  if (!pendingPathname) {
    return;
  }
  const pendingLogical = handbookLogicalPathname(pendingPathname);
  const committedLogical = handbookLogicalPathname(committedPathname);
  if (pendingLogical === committedLogical) {
    if (
      hashIdFrom(pendingHash).length === 0 ||
      hashIdFrom(pendingHash) === hashIdFrom(committedHash)
    ) {
      clearPendingNav();
      return;
    }
  }
  if (!usePending) {
    clearPendingNav();
  }
}

export function committedLocation(
  pathname: string,
  hash: string,
): { pathname: string; hash: string } {
  const pending = pendingNav;
  if (pending) {
    return { pathname: pending.pathname, hash: pending.hash };
  }
  return { pathname, hash };
}
