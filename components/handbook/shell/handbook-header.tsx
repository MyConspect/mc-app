"use client";

import Link from "next/link";
import { MyConspectLogo } from "@/components/brand/myconspect-logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { HandbookHeaderSearch } from "@/components/handbook/shell/handbook-header-search";
import { HandbookMobileMenuButton } from "@/components/handbook/shell/handbook-mobile-menu-button";

const logoLinkClass =
  "inline-flex shrink-0 items-center self-center rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-400";

export function HandbookHeader() {
  return (
    <header className="relative z-50 flex h-[56px] shrink-0 items-center gap-2 border-b border-border bg-surface px-3 sm:gap-3 sm:px-[18px]">
      <Link href="/" aria-label="MyConspect home" className={logoLinkClass}>
        <MyConspectLogo markClassName="size-7 md:size-5" />
      </Link>
      <div className="flex min-w-0 flex-[1_1_0] items-center sm:px-1 md:px-3">
        <HandbookHeaderSearch />
      </div>
      <div className="flex shrink-0 items-center gap-2 self-center">
        <div className="hidden md:contents">
          <ThemeToggle />
        </div>
        <HandbookMobileMenuButton />
      </div>
    </header>
  );
}
