import fs from "node:fs";
import path from "node:path";
import { PHASE1_CATALOG } from "@/lib/catalog";
import type { ContentLocale } from "@/lib/i18n/locales";
import { PARSE_LOGIC_REVISION } from "@/lib/parse/load";
import { resourcesRoot } from "@/lib/resourcesRoot";

/** Bump when catalog → nav build logic changes (invalidates process nav cache). */
export const HANDBOOK_NAV_BUILD_REVISION = 1;

function fileMtimeStamp(absPath: string): string {
  try {
    const stat = fs.statSync(absPath);
    return `${stat.mtimeMs}:${stat.size}`;
  } catch {
    return "missing";
  }
}

/** Process-cache key: locale + note mtimes + bindings + parse/nav revisions. */
export function handbookNavCacheStamp(locale: ContentLocale): string {
  const root = resourcesRoot();
  const basenames = [
    ...new Set(
      PHASE1_CATALOG.map((node) => node.markdownBasename).filter(
        (b): b is string => Boolean(b),
      ),
    ),
  ];
  let newestNote = "";
  for (const basename of basenames) {
    const stamp = fileMtimeStamp(path.join(root, locale, `${basename}.md`));
    if (stamp > newestNote) {
      newestNote = stamp;
    }
  }
  const bindings = fileMtimeStamp(
    path.join(root, "catalog", "topic-bindings.json"),
  );
  return [
    `nav:${HANDBOOK_NAV_BUILD_REVISION}`,
    `parse:${PARSE_LOGIC_REVISION}`,
    `locale:${locale}`,
    `note:${newestNote}`,
    `bind:${bindings}`,
    `nodes:${PHASE1_CATALOG.length}`,
  ].join("|");
}
