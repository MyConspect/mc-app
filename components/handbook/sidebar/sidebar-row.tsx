"use client";

import Link from "next/link";
import type { RefObject } from "react";
import { sidebarChildrenIndexed } from "@/lib/nav/sidebar-index";
import type { SidebarRow } from "@/lib/nav/types";
import { SidebarChevron } from "@/components/assets/icons/sidebar-chevron";
import {
  handleBranchRowClick,
  rowLabelClass,
  rowShellClass,
  sidebarRowStyle,
} from "@/components/handbook/sidebar/sidebar-row-model";
import { NoteSearchSnippetHighlighted } from "@/components/handbook/sidebar/note-search-snippet";

type SidebarNavRowProps = {
  row: SidebarRow;
  pathname: string;
  childIndex: Parameters<typeof sidebarChildrenIndexed>[0];
  open: boolean;
  pathHighlight: boolean;
  active: boolean;
  sticky: boolean;
  stickyIndex: number | undefined;
  stickyStackSize: number;
  activeRowRef: RefObject<HTMLAnchorElement | null>;
  onToggle: (id: string, parentId: string | null) => void;
  /** Flat result list: no chevrons, single indent, navigate on click. */
  flatSearch?: boolean;
  /** Notes search: excerpt below title. */
  noteSnippet?: string;
  searchHighlightQuery?: string;
};

export function SidebarNavRow({
  row,
  pathname,
  childIndex,
  open,
  pathHighlight,
  active,
  sticky,
  stickyIndex,
  stickyStackSize,
  activeRowRef,
  onToggle,
  flatSearch = false,
  noteSnippet,
  searchHighlightQuery = "",
}: SidebarNavRowProps) {
  const hasChildren = sidebarChildrenIndexed(childIndex, row.id).length > 0;
  const branchRow = hasChildren && !flatSearch;
  const visualStep = flatSearch ? 0 : Math.max(0, row.step - 1);
  const style = sidebarRowStyle(visualStep, sticky, stickyIndex);
  const shellClass = rowShellClass(
    pathHighlight,
    sticky,
    stickyIndex ?? 0,
    stickyStackSize,
  );
  const labelClass = rowLabelClass(row.step);

  if (branchRow) {
    return (
      <Link
        ref={active ? activeRowRef : undefined}
        href={row.href}
        aria-current={active ? "page" : undefined}
        aria-expanded={open}
        onClick={(e) =>
          handleBranchRowClick(
            e,
            onToggle,
            row.id,
            row.parentId,
            row.href,
            pathname,
            row.step,
            open,
          )
        }
        className={[shellClass, "pr-2"].join(" ")}
        style={style}
      >
        <span className="mt-0.5 inline-flex w-4 shrink-0 justify-center pl-0.5">
          <SidebarChevron className="-translate-y-px" open={open} />
        </span>
        <span className={[labelClass, "break-words"].join(" ")}>
          {row.label}
        </span>
      </Link>
    );
  }

  const stackedNoteHit = flatSearch && noteSnippet;

  return (
    <Link
      ref={active ? activeRowRef : undefined}
      href={row.href}
      aria-current={active ? "page" : undefined}
      className={[
        shellClass,
        stackedNoteHit ? "flex flex-col gap-1" : labelClass,
        "break-words pr-2",
      ].join(" ")}
      style={style}
    >
      {stackedNoteHit ? (
        <>
          <span className={labelClass}>{row.label}</span>
          <span className="text-sm leading-relaxed text-zinc-600 line-clamp-3 dark:text-zinc-400">
            <NoteSearchSnippetHighlighted
              text={noteSnippet}
              query={searchHighlightQuery}
            />
          </span>
        </>
      ) : (
        row.label
      )}
    </Link>
  );
}
