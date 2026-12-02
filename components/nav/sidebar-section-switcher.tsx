"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { HandbookSection } from "@/lib/nav/types";

export function sectionFromPathname(pathname: string): HandbookSection {
  return pathname === "/interviews" || pathname.startsWith("/interviews/")
    ? "interviews"
    : "conspect";
}

const TABS: { section: HandbookSection; label: string; href: string }[] = [
  { section: "conspect", label: "Conspect", href: "/conspect" },
  { section: "interviews", label: "Interviews", href: "/interviews" },
];

export function SidebarSectionSwitcher() {
  const pathname = usePathname();
  const active = sectionFromPathname(pathname);

  return (
    <div
      className="flex h-full w-full rounded-lg bg-zinc-100 p-0.5"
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
                ? "bg-white text-foreground shadow-sm"
                : "text-zinc-500 hover:text-zinc-800",
            ].join(" ")}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
