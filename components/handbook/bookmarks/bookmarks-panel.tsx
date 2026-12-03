"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState, useSyncExternalStore } from "react";
import {
  bookmarksInSection,
  clearBookmarksInSection,
  getServerBookmarks,
  readBookmarks,
  subscribeBookmarks,
} from "@/lib/nav/bookmarks";
import { sectionFromPathname } from "@/lib/nav/section";

function headerShellClass(highlighted: boolean): string {
  const base =
    "group flex min-h-[32px] w-full items-center justify-between gap-1.5 rounded-md px-2 py-1 text-left text-sm font-medium transition-colors";
  return highlighted
    ? `${base} bg-sidebar-path text-foreground`
    : `${base} text-muted-foreground hover:bg-sidebar-path/80`;
}

function IconTrash() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 6h18" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
    </svg>
  );
}

export function BookmarksPanel() {
  const pathname = usePathname();
  const section = sectionFromPathname(pathname);
  const [open, setOpen] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);

  const allBookmarks = useSyncExternalStore(
    subscribeBookmarks,
    readBookmarks,
    getServerBookmarks,
  );

  const bookmarks = useMemo(
    () => bookmarksInSection(allBookmarks, section),
    [allBookmarks, section],
  );

  const hasActive = bookmarks.some((bookmark) => bookmark.href === pathname);

  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    if (!hasActive && open) {
      setOpen(false);
    }
  }

  if (bookmarks.length === 0) {
    return null;
  }

  const onClearSection = () => {
    if (
      window.confirm(
        `Remove all ${section === "conspect" ? "Conspect" : "Interviews"} bookmarks?`,
      )
    ) {
      clearBookmarksInSection(section);
      setOpen(false);
    }
  };

  return (
    <section className="pb-1" aria-label="Bookmarks">
      <div className={headerShellClass(hasActive || open)}>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((current) => !current)}
          className="min-w-0 flex-1 text-left"
        >
          Bookmarks
        </button>
        <div className="relative size-6 shrink-0">
          <span
            aria-hidden
            className="absolute inset-0 flex items-center justify-center text-[11px] font-medium tabular-nums text-muted-foreground transition-opacity group-hover:opacity-0"
          >
            {bookmarks.length}
          </span>
          <button
            type="button"
            className="pointer-events-none absolute inset-0 inline-flex items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity group-hover:pointer-events-auto group-hover:opacity-100 hover:bg-zinc-100 hover:text-foreground focus-visible:pointer-events-auto focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/60 dark:hover:bg-zinc-800"
            aria-label="Clear all bookmarks in this section"
            onClick={onClearSection}
          >
            <IconTrash />
          </button>
        </div>
      </div>
      {open ? (
        <div className="mt-1.5 ml-1.5">
          <ul className="flex flex-col gap-0.5 border-l-2 border-yellow-200 pl-2 dark:border-yellow-800">
            {bookmarks.map((bookmark) => {
              const active = bookmark.href === pathname;
              return (
                <li key={bookmark.href}>
                  <Link
                    href={bookmark.href}
                    aria-current={active ? "page" : undefined}
                    className={[
                      "block min-w-0 rounded-md py-1.5 pl-1 text-sm leading-snug transition-colors",
                      active
                        ? "bg-sidebar-path font-medium text-foreground"
                        : "font-normal text-foreground/90 hover:bg-sidebar-path/80",
                    ].join(" ")}
                  >
                    <span className="line-clamp-2">{bookmark.title}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
