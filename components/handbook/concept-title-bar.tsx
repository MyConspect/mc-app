"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useIsBookmarked } from "@/components/handbook/bookmarks/use-is-bookmarked";
import { SearchQueryHighlighted } from "@/components/handbook/search/search-query-highlighted";
import type { ConceptPagerNeighbor } from "@/lib/nav/concept-pager";
import { toggleBookmark } from "@/lib/nav/bookmarks";

const TOOLBAR_SHELL =
  "inline-flex size-7 shrink-0 items-center justify-center rounded-full border-0 bg-transparent transition-colors";

const TOOLBAR_BTN = `${TOOLBAR_SHELL} concept-detail-toolbar-icon touch-manipulation cursor-pointer hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/60 dark:hover:bg-zinc-800 dark:focus-visible:ring-zinc-500/40`;

const TOOLBAR_BTN_DISABLED = `${TOOLBAR_SHELL} concept-detail-toolbar-icon concept-detail-toolbar-icon--disabled focus-visible:outline-none`;

const ICON = "size-4 shrink-0";

function IconChevronLeft() {
  return (
    <svg
      className={ICON}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function IconChevronRight() {
  return (
    <svg
      className={ICON}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

function IconLink() {
  return (
    <svg
      className={ICON}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}

function IconCheck() {
  return (
    <svg
      className={ICON}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function IconStar({ filled }: { filled: boolean }) {
  if (filled) {
    return (
      <svg className={`${ICON} text-amber-500`} viewBox="0 0 24 24" aria-hidden>
        <path
          d="M12 17.3 6.2 21l1.6-6.7L2 9.8l6.9-.6L12 3l3.1 6.2 6.9.6-5.8 4.5 1.6 6.7z"
          fill="currentColor"
        />
      </svg>
    );
  }
  return (
    <svg
      className={ICON}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  );
}

async function copyPageUrl(): Promise<void> {
  const url = window.location.href.split("#")[0];
  try {
    await navigator.clipboard.writeText(url);
    return;
  } catch {
    /* fallback below */
  }

  const textarea = document.createElement("textarea");
  textarea.value = url;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  document.body.removeChild(textarea);
}

type ConceptTitleBarProps = {
  title: string;
  prev?: ConceptPagerNeighbor;
  next?: ConceptPagerNeighbor;
  /** Depth switch or other controls before pager (Quick / Detailed). */
  leadingActions?: ReactNode;
  /** Topics search — highlight substring in heading (plain query string). */
  searchHighlightQuery?: string;
};

function PagerControl({
  neighbor,
  direction,
}: {
  neighbor?: ConceptPagerNeighbor;
  direction: "prev" | "next";
}) {
  const Icon = direction === "prev" ? IconChevronLeft : IconChevronRight;
  const which = direction === "prev" ? "Previous" : "Next";

  if (!neighbor) {
    return (
      <button
        type="button"
        className={TOOLBAR_BTN_DISABLED}
        disabled
        aria-disabled
        aria-label={`${which} concept (none)`}
      >
        <Icon />
      </button>
    );
  }

  return (
    <Link
      href={neighbor.href}
      className={TOOLBAR_BTN}
      aria-label={`${which}: ${neighbor.label}`}
      title={`${which}: ${neighbor.label}`}
    >
      <Icon />
    </Link>
  );
}

type ConceptTitleToolbarProps = {
  prev?: ConceptPagerNeighbor;
  next?: ConceptPagerNeighbor;
  leadingActions?: ReactNode;
  linkCopied: boolean;
  bookmarked: boolean;
  onCopyLink: () => void;
  onToggleBookmark: () => void;
  showLeading?: boolean;
};

function ConceptTitleToolbar({
  prev,
  next,
  leadingActions,
  linkCopied,
  bookmarked,
  onCopyLink,
  onToggleBookmark,
  showLeading = true,
}: ConceptTitleToolbarProps) {
  return (
    <>
      {showLeading ? leadingActions : null}
      <PagerControl neighbor={prev} direction="prev" />
      <PagerControl neighbor={next} direction="next" />
      <button
        type="button"
        className={`${TOOLBAR_BTN}${linkCopied ? " text-emerald-600 dark:text-emerald-400" : ""}`}
        aria-label={linkCopied ? "Link copied" : "Copy link"}
        title={linkCopied ? "Copied!" : "Copy page link"}
        onClick={onCopyLink}
      >
        {linkCopied ? <IconCheck /> : <IconLink />}
      </button>
      <button
        type="button"
        className={TOOLBAR_BTN}
        aria-label={bookmarked ? "Remove bookmark" : "Add bookmark"}
        title={bookmarked ? "Remove bookmark" : "Add bookmark"}
        aria-pressed={bookmarked}
        onClick={onToggleBookmark}
      >
        <IconStar filled={bookmarked} />
      </button>
    </>
  );
}

export function ConceptTitleBar({
  title,
  prev,
  next,
  leadingActions,
  searchHighlightQuery = "",
}: ConceptTitleBarProps) {
  const pathname = usePathname();
  const bookmarked = useIsBookmarked(pathname);
  const [linkCopied, setLinkCopied] = useState(false);
  const copyResetRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    return () => {
      if (copyResetRef.current !== undefined) {
        clearTimeout(copyResetRef.current);
      }
    };
  }, []);

  const onCopyLink = useCallback(() => {
    void copyPageUrl().then(() => {
      setLinkCopied(true);
      if (copyResetRef.current !== undefined) {
        clearTimeout(copyResetRef.current);
      }
      copyResetRef.current = setTimeout(() => setLinkCopied(false), 2000);
    });
  }, []);

  const onToggleBookmark = useCallback(() => {
    toggleBookmark({ href: pathname, title });
  }, [pathname, title]);

  const toolbarProps: ConceptTitleToolbarProps = {
    prev,
    next,
    leadingActions,
    linkCopied,
    bookmarked,
    onCopyLink,
    onToggleBookmark,
  };

  return (
    <>
      <div className="concept-detail-title concept-detail-title--solo concept-detail-title--in-panel">
        <h1 className="concept-detail-title__heading">
          {searchHighlightQuery ? (
            <SearchQueryHighlighted text={title} query={searchHighlightQuery} />
          ) : (
            title
          )}
        </h1>
        {leadingActions ? (
          <div className="concept-detail-title__leading shrink-0 self-start md:hidden">
            {leadingActions}
          </div>
        ) : null}
        <div
          className="concept-detail-title__actions hidden md:flex"
          aria-label="Topic actions"
        >
          <ConceptTitleToolbar {...toolbarProps} />
        </div>
      </div>
      <div
        className="concept-detail-mobile-toolbar hidden max-md:flex"
        role="toolbar"
        aria-label="Topic actions"
      >
        <ConceptTitleToolbar {...toolbarProps} showLeading={false} />
      </div>
      <span className="sr-only" aria-live="polite">
        {linkCopied ? "Link copied to clipboard" : ""}
      </span>
    </>
  );
}
