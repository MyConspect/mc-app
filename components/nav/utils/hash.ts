import { conceptHref, splitHref } from "@/lib/nav";
import {
  handbookHashFragmentBody,
  parseHandbookHashFragment,
} from "@/lib/nav/handbookHash";
import { handbookLogicalPathname } from "@/lib/i18n/sectionPaths";
import {
  clearPendingNav,
  committedLocation,
  getPendingNav,
  pendingPathMatches,
  setClientPathname,
  setPendingNav,
  takePendingHashForPath as takePendingHashFromStore,
} from "../state/handbookNavStore";
import {
  resolveHandbookHref,
  resolveHandbookPathHash,
} from "../state/handbookHrefResolve";
import { hashIdFrom } from "@/lib/nav/navUtils";
import { clearConceptNavForPath, recordConceptNav } from "./conceptNavBack";

let suppressConceptNavRecord = false;
let suppressNextConceptHash = 0;

/** Skip recording on the next same-document hash change (concept back/forward chrome). */
export function suppressNextConceptNavRecord() {
  suppressConceptNavRecord = true;
}

function maybeRecordConceptNav(
  pathname: string,
  fromConceptId: string,
  toConceptId: string,
) {
  if (suppressConceptNavRecord) {
    suppressConceptNavRecord = false;
    return;
  }
  recordConceptNav(pathname, fromConceptId, toConceptId);
}

export { hashIdFrom };

const hashListeners = new Set<() => void>();

function notifyHashListeners() {
  for (const listener of hashListeners) {
    listener();
  }
}

export function subscribeHash(onStoreChange: () => void) {
  hashListeners.add(onStoreChange);
  window.addEventListener("hashchange", onStoreChange);
  // Hard reload keeps `#` in the URL but skips `hashchange` — re-read after hydration.
  queueMicrotask(onStoreChange);
  return () => {
    hashListeners.delete(onStoreChange);
    window.removeEventListener("hashchange", onStoreChange);
  };
}

export function getHash() {
  return window.location.hash;
}

export function getServerHash() {
  return "";
}

export function dispatchHashChange(scroll?: boolean) {
  notifyHashListeners();
  if (scroll === undefined) {
    window.dispatchEvent(new Event("hashchange"));
    return;
  }
  window.dispatchEvent(new CustomEvent("hashchange", { detail: { scroll } }));
}

/** Optimistic handbook route queued before Next.js commits (see `queueHandbookNavigate`). */
export type PendingNav = {
  readonly pathname: string;
  readonly hash: string;
};

export {
  clearPendingNav as clearPendingPathHash,
  getPendingHash,
  getPendingPathname,
  getServerPendingHash,
  getServerPendingPathname,
  subscribePendingNav as subscribePendingPath,
} from "../state/handbookNavStore";

export function handbookLocation(
  pathname: string,
  hash: string,
): { readonly pathname: string; readonly hash: string } {
  return committedLocation(pathname, hash);
}

export function applySameDocumentHref(
  nextPath: string,
  nextHash: string,
  currentPath: string,
): boolean {
  const currentHash = window.location.hash;
  const nextLogical = handbookLogicalPathname(nextPath);
  const currentLogical = handbookLogicalPathname(
    splitHref(currentPath).pathname || currentPath,
  );
  if (nextLogical === currentLogical && nextHash === currentHash) {
    clearPendingNav();
    dispatchHashChange();
    return true;
  }
  if (nextLogical === currentLogical) {
    maybeRecordConceptNav(
      nextPath,
      hashIdFrom(currentHash),
      hashIdFrom(nextHash),
    );
    window.history.replaceState(
      window.history.state,
      "",
      `${nextPath}${nextHash}`,
    );
    clearPendingNav();
    dispatchHashChange();
    return true;
  }
  return false;
}

export function takePendingHashForPath(pathname: string): string | null {
  return takePendingHashFromStore(pathname);
}

export function setHashOnPath(pathname: string, id: string, scroll = true) {
  const next = `#${id}`;
  const url = `${pathname}${window.location.search}${next}`;
  if (
    `${window.location.pathname}${window.location.search}${window.location.hash}` !==
    url
  ) {
    maybeRecordConceptNav(pathname, hashIdFrom(window.location.hash), id);
    window.history.replaceState(window.history.state, "", url);
  }
  if (typeof document !== "undefined") {
    const { conceptId } = parseHandbookHashFragment(id);
    document.documentElement.dataset.conceptHash = conceptId || id;
  }
  dispatchHashChange(scroll);
  const pending = getPendingNav();
  const pendingAligned =
    pending !== null &&
    pendingPathMatches(pending.pathname, pathname) &&
    pending.hash === next;
  if (!pendingAligned) {
    clearPendingNav();
  }
}

/**
 * Same-topic concept from sidebar/search: optimistic pending hash, then URL.
 * Keeps {@link useHandbookLocation} on the target concept before the drawer closes.
 */
/** Skip one `nextConceptHash` pass after chrome initiated a concept hop. */
export function consumeSuppressNextConceptHash(): boolean {
  if (suppressNextConceptHash > 0) {
    suppressNextConceptHash -= 1;
    return true;
  }
  return false;
}

export function armSuppressNextConceptHash(): void {
  suppressNextConceptHash += 1;
}

function markConceptNavFromChrome(): void {
  armSuppressNextConceptHash();
}

/**
 * Same-topic path concept: update URL without an RSC round-trip (sidebar leaf hops).
 */
export function applySameTopicConceptPath(
  pathname: string,
  conceptId: string,
  fromConceptId: string,
  scroll = true,
): void {
  if (typeof window === "undefined") {
    return;
  }
  markConceptNavFromChrome();
  const nextHash = window.location.hash;
  const url = `${pathname}${window.location.search}${nextHash}`;
  maybeRecordConceptNav(pathname, fromConceptId, conceptId);
  if (
    `${window.location.pathname}${window.location.search}${window.location.hash}` !==
    url
  ) {
    window.history.pushState(window.history.state, "", url);
  }
  if (nextHash.length > 0) {
    window.history.replaceState(
      window.history.state,
      "",
      `${pathname}${window.location.search}`,
    );
  }
  document.documentElement.dataset.conceptHash = conceptId;
  setClientPathname(pathname);
  clearPendingNav();
  dispatchHashChange(scroll);
}

export function applySameTopicConceptHash(
  topicHref: string,
  conceptId: string,
  committedPathname: string,
  scroll = true,
  sectionId = "",
): void {
  markConceptNavFromChrome();
  const targetHref = conceptHref(topicHref, conceptId, sectionId);
  const { pathname: pendingPath, hash: pendingHashPart } =
    resolveHandbookPathHash(targetHref, committedPathname);
  setPendingNav(pendingPath, pendingHashPart);
  const { pathname: canonicalPath } = splitHref(
    resolveHandbookHref(targetHref, committedPathname),
  );
  let pathForHash = canonicalPath;
  if (typeof window !== "undefined") {
    if (pendingPathMatches(window.location.pathname, canonicalPath)) {
      pathForHash = window.location.pathname;
    }
  }
  const fragmentBody = handbookHashFragmentBody(sectionId, conceptId);
  if (typeof document !== "undefined") {
    document.documentElement.dataset.conceptHash = conceptId;
  }
  setHashOnPath(pathForHash, fragmentBody, scroll);
}

export function setHashIfChanged(id: string, scroll = true) {
  const next = `#${id}`;
  if (window.location.hash === next) {
    return false;
  }
  setHashOnPath(window.location.pathname, id, scroll);
  return true;
}

export function replacePathHash(pathname: string, hash: string) {
  window.history.replaceState(window.history.state, "", `${pathname}${hash}`);
  dispatchHashChange(true);
}

export function clearConceptHash(scroll = false) {
  const next = `${window.location.pathname}${window.location.search}`;
  if (`${next}${window.location.hash}` !== next) {
    window.history.replaceState(window.history.state, "", next);
  }
  clearConceptNavForPath(window.location.pathname);
  clearPendingNav();
  dispatchHashChange(scroll);
}

export function shouldScrollFromHashEvent(event?: Event): boolean {
  if (event == null) {
    return true;
  }
  if (event instanceof CustomEvent) {
    const detail = event.detail as { scroll?: boolean } | undefined;
    return detail?.scroll !== false;
  }
  return true;
}
