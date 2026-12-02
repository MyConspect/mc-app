"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { sectionFromPathname, sectionHubHref } from "@/lib/nav/section";
import type { HandbookSection } from "@/lib/nav/types";

const TABS: { section: HandbookSection; label: string; href: string }[] = [
  { section: "conspect", label: "Conspect", href: sectionHubHref("conspect") },
  {
    section: "interviews",
    label: "Interviews",
    href: sectionHubHref("interviews"),
  },
];

export function SidebarSectionSwitcher() {
  const pathname = usePathname();
  const active = sectionFromPathname(pathname);

  return (
    <div
      className="flex h-full w-full rounded-lg bg-surface-muted p-0.5"
      role="tablist"
      aria-label="Handbook section"
    >
      {TABS.map((tab) => {
        const selected = active === tab.section;
        return (
          <Link
            key={tab.section}
            href={tab.href}
            role="tab"
            aria-selected={selected}
            className={[
              "flex flex-1 items-center justify-center rounded-md text-sm font-medium transition-colors",
              selected
                ? "bg-segment-active text-foreground shadow-sm dark:shadow-none"
                : "text-muted-foreground hover:text-foreground",
            ].join(" ")}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
