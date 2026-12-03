/**
 * Cross-check mc-content note links vs Phase-1 catalog href index.
 * Run: MYCONSPECT_NOTES_ROOT=../mc-content npm run audit:note-links
 */
import fs from "node:fs";
import path from "node:path";
import { buildPhaseCatalog } from "../lib/catalog/expand-catalog";
import { PHASE1_CATALOG } from "../lib/catalog/minimal";
import { DEFAULT_CONTENT_LOCALE } from "../lib/i18n/locales";
import { getHandbookNav } from "../lib/nav/build-nav-for-locale";
import { hrefForFile } from "../lib/nav/note-hrefs";
import { canonicalLinkHash } from "../lib/parse/parse";
import { resourcesRoot } from "../lib/resourcesRoot";

const locale = DEFAULT_CONTENT_LOCALE;
const notesRoot = path.join(resourcesRoot(), locale);

const catalog = buildPhaseCatalog(PHASE1_CATALOG);
const inCatalog = new Set(
  catalog.map((n) => n.markdownBasename).filter(Boolean) as string[],
);

getHandbookNav(locale);

const mdLink =
  /\[([^\]]*)\]\((?:\.\.\/|\.\/)?(\d+_[a-z0-9_]+\.md)(#[^)\s]*)?\)/gi;
const fragLink = /\[([^\]]*)\]\(#([^)\s]+)\)/gi;

type Bucket = {
  crossFile: { ok: number; fail: number };
  fragment: { ok: number; fail: number };
};

const bucket: Bucket = {
  crossFile: { ok: 0, fail: 0 },
  fragment: { ok: 0, fail: 0 },
};

const failTargets = new Map<string, number>();

for (const file of fs
  .readdirSync(notesRoot)
  .filter((name) => name.endsWith(".md"))) {
  const sourceBasename = file.replace(/\.md$/, "");
  const text = fs.readFileSync(path.join(notesRoot, file), "utf8");

  let match: RegExpExecArray | null;
  mdLink.lastIndex = 0;
  while ((match = mdLink.exec(text))) {
    const linkText = match[1];
    const targetFile = match[2];
    const hash = match[3];
    const base = targetFile.replace(/\.md$/, "");
    const href = hrefForFile(targetFile, {
      locale,
      hash: canonicalLinkHash(linkText, hash),
      linkText,
    });
    if (href) {
      bucket.crossFile.ok++;
    } else {
      bucket.crossFile.fail++;
      failTargets.set(base, (failTargets.get(base) ?? 0) + 1);
    }
  }

  fragLink.lastIndex = 0;
  while ((match = fragLink.exec(text))) {
    const linkText = match[1];
    const fragment = match[2];
    const href = hrefForFile(`${sourceBasename}.md`, {
      locale,
      hash: canonicalLinkHash(linkText, `#${fragment}`),
      linkText,
    });
    if (href) {
      bucket.fragment.ok++;
    } else {
      bucket.fragment.fail++;
    }
  }
}

const topFails = [...failTargets.entries()]
  .sort((left, right) => right[1] - left[1])
  .slice(0, 15);

console.log(
  JSON.stringify(
    {
      notesRoot,
      catalogBasenames: inCatalog.size,
      crossFile: bucket.crossFile,
      fragment: bucket.fragment,
      topUnresolvedTargets: Object.fromEntries(topFails),
    },
    null,
    2,
  ),
);

if (bucket.crossFile.fail > 0 || bucket.fragment.fail > 0) {
  process.exitCode = 1;
}
