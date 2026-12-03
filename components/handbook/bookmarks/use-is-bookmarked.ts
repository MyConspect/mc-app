"use client";

import { useSyncExternalStore } from "react";
import {
  getServerBookmarks,
  readBookmarks,
  subscribeBookmarks,
} from "@/lib/nav/bookmarks";

export function useIsBookmarked(href: string): boolean {
  const bookmarks = useSyncExternalStore(
    subscribeBookmarks,
    readBookmarks,
    getServerBookmarks,
  );
  return bookmarks.some((bookmark) => bookmark.href === href);
}
