import Link from "next/link";
import { MyConspectLogo } from "@/components/brand/myconspect-logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export function HandbookHeader() {
  return (
    <header className="flex h-[56px] shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-[18px]">
      <Link
        href="/"
        className="min-w-0 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-400"
      >
        <MyConspectLogo />
      </Link>
      <ThemeToggle />
    </header>
  );
}
