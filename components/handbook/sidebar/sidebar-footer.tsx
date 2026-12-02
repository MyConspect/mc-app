import Link from "next/link";
import {
  BookIcon,
  GitHubIcon,
  LinkedInIcon,
} from "@/components/assets/icons/footer-social";
import { siteUpdatedDisplay } from "@/lib/site-updated";

const GITHUB_URL = "https://github.com/MyConspect/mc-app";
const LINKEDIN_URL = "https://www.linkedin.com/in/radomir-radionov/";

const iconLinkClass =
  "inline-flex rounded-md p-1 text-muted-foreground transition-colors hover:bg-zinc-100 hover:text-foreground dark:hover:bg-zinc-800";

export function SidebarFooter() {
  const { dateTime, label } = siteUpdatedDisplay();

  return (
    <footer className="relative z-10 shrink-0 border-t border-border bg-surface px-3 pb-2.5 pt-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Link href="/" className={iconLinkClass} aria-label="MyConspect home">
            <BookIcon />
          </Link>
          <span className="h-4 w-px bg-border" aria-hidden />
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
        </div>
        <div className="text-right text-[11px] leading-snug text-muted-foreground">
          <div>Last updated</div>
          <time dateTime={dateTime}>{label}</time>
        </div>
      </div>
    </footer>
  );
}
