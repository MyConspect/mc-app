/**
 * Phase A helper for conspect-legacy-redirects-removal.prompt.md
 * Scans mc-app + mc-content (via MYCONSPECT_NOTES_ROOT) for strings that look
 * like legacy redirect *sources* (unprefixed handbook paths, old track slugs).
 *
 * Usage:
 *   MYCONSPECT_NOTES_ROOT=../mc-content npx tsx scripts/audit-legacy-redirect-coverage.ts
 */
import fs from "node:fs";
import path from "node:path";
import { loadEnvConfig } from "@next/env";
import { resourcesRoot } from "@/lib/resourcesRoot";
import { soleSubjectGroupedCanonicalRedirects } from "@/lib/catalog/topicPath";
import { legacyFlatSlugRedirects } from "@/lib/catalog/legacyFlatSlugRedirects";
import { unprefixedHandbookSectionRedirects } from "@/lib/catalog/unprefixedSectionRedirects";
import { handbookRedirects } from "@/lib/redirects";

loadEnvConfig(process.cwd());

const HANDBOOK_TRACK =
  "backend|frontend|computer-science|databases|testing|ai|behavior|advanced|other";

/** Handbook path segments in prose — not third-party URLs (e.g. expressjs.com/en/). */
const LEGACY_PATTERNS: { readonly id: string; readonly re: RegExp }[] = [
  {
    id: "unprefixed-handbook-url",
    re: new RegExp(`(^|[\\s\`"'])/(en|ru)/(${HANDBOOK_TRACK})/`),
  },
  {
    id: "old-top-level-handbook-track",
    re: new RegExp(
      `(^|[\\s\`"'])/(data-structures|algorithms|system-design|other)/`,
    ),
  },
];

type Hit = { file: string; line: number; id: string; snippet: string };

function walkMarkdown(root: string, acc: string[] = []): string[] {
  if (!fs.existsSync(root)) {
    return acc;
  }
  for (const ent of fs.readdirSync(root, { withFileTypes: true })) {
    const full = path.join(root, ent.name);
    if (ent.name === "node_modules" || ent.name === ".git") {
      continue;
    }
    if (ent.isDirectory()) {
      walkMarkdown(full, acc);
    } else if (ent.name.endsWith(".md")) {
      acc.push(full);
    }
  }
  return acc;
}

/** User-facing absolute paths in notes/docs — catalog `topic.href` stays logical (no section). */
function scan(): Hit[] {
  const roots = [resourcesRoot()];
  const hits: Hit[] = [];
  for (const root of roots) {
    for (const file of walkMarkdown(root)) {
      const text = fs.readFileSync(file, "utf8");
      const lines = text.split("\n");
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i] ?? "";
        for (const { id, re } of LEGACY_PATTERNS) {
          if (!re.test(line)) {
            continue;
          }
          if (
            line.includes("/conspect/") ||
            line.includes("/interviews/") ||
            line.includes("://")
          ) {
            continue;
          }
          hits.push({
            file: path.relative(process.cwd(), file),
            line: i + 1,
            id,
            snippet: line.trim().slice(0, 120),
          });
        }
      }
    }
  }
  return hits;
}

function main() {
  const h = handbookRedirects().length;
  const flat = legacyFlatSlugRedirects().length;
  const s = soleSubjectGroupedCanonicalRedirects().length;
  const u = unprefixedHandbookSectionRedirects().length;
  const hits = scan();

  console.log("Redirect rules:");
  console.log(`  handbookRedirects total: ${h}`);
  console.log(`    includes legacyFlatSlugRedirects: ${flat}`);
  console.log(`    includes soleSubjectGroupedCanonicalRedirects: ${s}`);
  console.log(`    includes unprefixedHandbookSectionRedirects: ${u}`);
  console.log(`    hand-maintained (approx): ${h - flat - s - u}`);
  console.log("");
  console.log(
    `Emitter hits (legacy-looking paths in src + notes): ${hits.length}`,
  );
  const byId = new Map<string, number>();
  for (const hit of hits) {
    byId.set(hit.id, (byId.get(hit.id) ?? 0) + 1);
  }
  for (const [id, n] of byId) {
    console.log(`  ${id}: ${n}`);
  }
  for (const hit of hits.slice(0, 40)) {
    console.log(`${hit.id}\t${hit.file}:${hit.line}\t${hit.snippet}`);
  }
  if (hits.length > 40) {
    console.log(`… and ${hits.length - 40} more`);
  }
  process.exit(hits.length > 0 ? 1 : 0);
}

main();
