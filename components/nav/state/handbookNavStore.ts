import { handbookLogicalPathname } from "@/lib/i18n/sectionPaths";
import { hashIdFrom } from "@/lib/nav/navUtils";

/** Optimistic route before Next.js commits pathname. */
export type HandbookPendingNav = {
  readonly pathname: string;
  readonly hash: string;
};

let pendingNav: HandbookPendingNav | null = null;
const pendingListeners = new Set<() => void>();

function notifyPendingListeners() {
  for (const listener of pendingListeners) {
    listener();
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
  notifyPendingListeners();
}

export function setPendingNav(pathname: string, hash: string): void {
  if (
    pendingNav?.pathname === pathname &&
    hash === "" &&
    pendingNav.hash !== ""
  ) {
    return;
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
    pendingNav = null;
    notifyPendingListeners();
    return null;
  }
  const { hash } = pendingNav;
  pendingNav = null;
  notifyPendingListeners();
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
  if (!pendingPathname) {
    return;
  }
  if (
    handbookLogicalPathname(pendingPathname) ===
      handbookLogicalPathname(committedPathname) &&
    hashIdFrom(pendingHash).length > 0 &&
    hashIdFrom(pendingHash) === hashIdFrom(committedHash)
  ) {
    clearPendingNav();
    return;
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