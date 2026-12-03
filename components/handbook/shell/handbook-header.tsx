"use client";

import Link from "next/link";
import { MyConspectLogo } from "@/components/brand/myconspect-logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { HandbookHeaderSearch } from "@/components/handbook/shell/handbook-header-search";
import { HandbookMobileMenuButton } from "@/components/handbook/shell/handbook-mobile-menu-button";

export function HandbookHeader() {
  return (
    <header className="relative z-50 flex h-[56px] shrink-0 items-center gap-3 border-b border-border bg-surface px-[18px]">
      <Link
        href="/"
        aria-label="MyConspect home"
        className="shrink-0 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-400"
      >
        <MyConspectLogo />
      </Link>
      <div className="flex min-w-0 flex-1 items-center justify-center px-1 sm:px-3">
        <HandbookHeaderSearch />
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <div className="hidden md:contents">
          <ThemeToggle />
        </div>
        <HandbookMobileMenuButton />
      </div>
    </header>
  );
}
