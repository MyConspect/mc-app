"use client";

import {
  GitHubIcon,
  LinkedInIcon,
} from "@/components/assets/icons/footer-social";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { siteUpdatedDisplay } from "@/lib/site-updated";

const GITHUB_URL = "https://github.com/MyConspect/mc-app";
const LINKEDIN_URL = "https://www.linkedin.com/in/radomir-radionov/";

const iconLinkClass =
  "inline-flex rounded-md p-1 text-muted-foreground transition-colors hover:bg-zinc-100 hover:text-foreground dark:hover:bg-zinc-800";

export function SidebarFooter() {
  const { dateTime, label } = siteUpdatedDisplay();

  return (
    <footer className="relative z-10 shrink-0 border-t border-border bg-surface px-3 pb-2.5 pt-3">
      <div className="handbook-sidebar-footer-bar flex items-center justify-between gap-2">
        <div className="flex min-w-0 shrink items-center gap-1.5">
          <a
            href={GITHUB_URL}
            className={iconLinkClass}
            aria-label="mc-app on GitHub"
            target="_blank"
            rel="noopener noreferrer"
          >
            <GitHubIcon />
          </a>
          <a
            href={LINKEDIN_URL}
            className={iconLinkClass}
            aria-label="Radomir on LinkedIn"
            target="_blank"
            rel="noopener noreferrer"
          >
            <LinkedInIcon />
          </a>
          <span
            className="mx-0.5 h-4 w-px shrink-0 bg-border md:hidden"
            aria-hidden
          />
          <div className="shrink-0 md:hidden">
            <ThemeToggle />
          </div>
        </div>
        <div className="handbook-sidebar-footer-meta shrink-0 text-right text-[11px] leading-snug text-muted-foreground">
          <div>Last updated</div>
          <time dateTime={dateTime}>{label}</time>
        </div>
      </div>
    </footer>
  );
}
