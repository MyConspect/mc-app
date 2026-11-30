import { applySameDocumentHref } from "./utils/hash";
import { setBookmarkNavMode } from "./utils/bookmarkNavMode";
import { setPendingNav } from "./state/handbookNavStore";
import { resolveHandbookPathHash } from "./state/handbookHrefResolve";

/** Queue optimistic pathname/hash only (Next `<Link>` still performs navigation). */
export function queueHandbookNavigate(
  href: string,
  currentPath?: string,
): void {
  const { pathname, hash } = resolveHandbookPathHash(href, currentPath);
  setPendingNav(
    pathname,
    hash,
    currentPath ??
      (typeof window !== "undefined" ? window.location.pathname : undefined),
  );
}

/**
 * Single write path for handbook navigation (section prefix, same-document hash, pending + push).
 */
export function navigateHandbook(
  href: string,
  currentPath: string,
  push: (pathname: string) => void,
  options?: { bookmarkNav?: boolean },
): void {
  if (!options?.bookmarkNav) {
    setBookmarkNavMode(false);
  }
  const { pathname, hash } = resolveHandbookPathHash(href, currentPath);
  if (applySameDocumentHref(pathname, hash, currentPath)) {
    return;
  }
  queueHandbookNavigate(href, currentPath);
  push(pathname);
}

export { resolveHandbookHref } from "./state/handbookHrefResolve";
