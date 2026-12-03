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

type SidebarNavRowProps = {
  row: SidebarRow;
  pathname: string;
  childIndex: Parameters<typeof sidebarChildrenIndexed>[0];
  open: boolean;
  active: boolean;
  sticky: boolean;
  stickyIndex: number | undefined;
  stickyStackSize: number;
  activeRowRef: RefObject<HTMLAnchorElement | null>;
  onToggle: (id: string, parentId: string | null) => void;
};

export function SidebarNavRow({
  row,
  pathname,
  childIndex,
  open,
  active,
  sticky,
  stickyIndex,
  stickyStackSize,
  activeRowRef,
  onToggle,
}: SidebarNavRowProps) {
  const hasChildren = sidebarChildrenIndexed(childIndex, row.id).length > 0;
  const visualStep = Math.max(0, row.step - 1);
  const style = sidebarRowStyle(visualStep, sticky, stickyIndex);
  const shellClass = rowShellClass(
    active,
    open,
    sticky,
    stickyIndex ?? 0,
    stickyStackSize,
  );

  if (hasChildren) {
    return (
      <Link
        ref={active ? activeRowRef : undefined}
        href={row.href}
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
        <span className={[rowLabelClass(row.step), "break-words"].join(" ")}>
          {row.label}
        </span>
      </Link>
    );
  }

  return (
    <Link
      ref={active ? activeRowRef : undefined}
      href={row.href}
      className={[shellClass, rowLabelClass(row.step), "break-words pr-2"].join(
        " ",
      )}
      style={style}
    >
      {row.label}
    </Link>
  );
}
