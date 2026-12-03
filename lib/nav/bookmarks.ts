import {
  BOOKMARKS_MAX,
  BOOKMARKS_STORAGE_KEY,
} from "@/lib/constants/bookmarks";
import { sectionFromPathname } from "@/lib/nav/section";
import type { HandbookSection } from "@/lib/nav/types";

export type Bookmark = {
  readonly href: string;
  readonly title: string;
  readonly savedAt: number;
};

export type BookmarkInput = {
  readonly href: string;
  readonly title: string;
};

const EMPTY_BOOKMARKS: readonly Bookmark[] = [];

let cache: readonly Bookmark[] | null = null;
/** After first client read, remounts reuse localStorage via `getServerBookmarks`. */
let storeHydratedOnClient = false;
const listeners = new Set<() => void>();

function emitBookmarks() {
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeBookmarks(onStoreChange: () => void) {
  listeners.add(onStoreChange);
  return () => {
    listeners.delete(onStoreChange);
  };
}

function normalizeHref(value: unknown): string | null {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//")
  ) {
    return null;
  }
  const hashIndex = value.indexOf("#");
  const path = hashIndex === -1 ? value : value.slice(0, hashIndex);
  return path.length > 0 ? path : null;
}

function normalizeTitle(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const title = value.trim();
  return title.length > 0 ? title : null;
}

function parseBookmark(value: unknown): Bookmark | null {
  if (!value || typeof value !== "object") {
    return null;
  }
  const record = value as Record<string, unknown>;
  const href = normalizeHref(record.href);
  const title = normalizeTitle(record.title);
  if (!href || !title) {
    return null;
  }
  const savedAt =
    typeof record.savedAt === "number" && Number.isFinite(record.savedAt)
      ? record.savedAt
      : 0;
  return { href, title, savedAt };
}

function bookmarkKey(href: string): string {
  return href;
}

export function bookmarksInSection(
  bookmarks: readonly Bookmark[],
  section: HandbookSection,
): Bookmark[] {
  return bookmarks.filter(
    (bookmark) => sectionFromPathname(bookmark.href) === section,
  );
}

export function readBookmarks(): readonly Bookmark[] {
  if (typeof window !== "undefined") {
    storeHydratedOnClient = true;
  }
  if (cache) {
    return cache;
  }
  if (typeof window === "undefined") {
    return EMPTY_BOOKMARKS;
  }
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_STORAGE_KEY);
    if (!raw) {
      cache = EMPTY_BOOKMARKS;
      return cache;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      cache = EMPTY_BOOKMARKS;
      return cache;
    }
    const items: Bookmark[] = [];
    const seen = new Set<string>();
    for (const entry of parsed) {
      const bookmark = parseBookmark(entry);
      if (!bookmark) {
        continue;
      }
      const key = bookmarkKey(bookmark.href);
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      items.push(bookmark);
      if (items.length >= BOOKMARKS_MAX) {
        break;
      }
    }
    items.sort((left, right) => right.savedAt - left.savedAt);
    cache = items;
    return cache;
  } catch {
    cache = EMPTY_BOOKMARKS;
    return cache;
  }
}

export function getServerBookmarks(): readonly Bookmark[] {
  if (typeof window !== "undefined" && storeHydratedOnClient) {
    return readBookmarks();
  }
  return EMPTY_BOOKMARKS;
}

function writeBookmarks(items: readonly Bookmark[]) {
  cache = items.length === 0 ? EMPTY_BOOKMARKS : items;
  try {
    window.localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Private mode or quota — browsing should still work.
  }
  emitBookmarks();
}

export function isBookmarked(href: string): boolean {
  const key = bookmarkKey(href);
  return readBookmarks().some((bookmark) => bookmarkKey(bookmark.href) === key);
}

export function toggleBookmark(input: BookmarkInput): boolean {
  const href = normalizeHref(input.href);
  const title = normalizeTitle(input.title);
  if (!href || !title) {
    return false;
  }
  const key = bookmarkKey(href);
  const current = readBookmarks();
  const exists = current.some((bookmark) => bookmarkKey(bookmark.href) === key);
  if (exists) {
    writeBookmarks(
      current.filter((bookmark) => bookmarkKey(bookmark.href) !== key),
    );
    return false;
  }
  const next: Bookmark = { href, title, savedAt: Date.now() };
  writeBookmarks([next, ...current].slice(0, BOOKMARKS_MAX));
  return true;
}

export function clearAllBookmarks(): void {
  writeBookmarks([]);
}

export function clearBookmarksInSection(section: HandbookSection): void {
  const kept = readBookmarks().filter(
    (bookmark) => sectionFromPathname(bookmark.href) !== section,
  );
  writeBookmarks(kept);
}
