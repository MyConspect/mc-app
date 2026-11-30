/**
 * Find conspect markdown links that rely on canonicalLinkHash (compact-equal hashes).
 * Usage: npx tsx scripts/audit-canonical-link-hash.ts [--json]
 */
import fs from "node:fs";
import path from "node:path";
import { loadEnvConfig } from "@next/env";
import { resourcesRoot } from "@/lib/resourcesRoot";
import { slugify } from "@/lib/parse/parse";

loadEnvConfig(process.cwd());
const ROOT = resourcesRoot();
const LOCALES = ["en", "ru"] as const;

type Finding = {
  locale: string;
  file: string;
  line: number;
  label: string;
  hash: string;
  suggested: string;
  kind: "compact-mismatch" | "q-prefix";
};

const mdLink =
  /\[([^\]]+)\]\((?:\.\.\/)?(?:\.\/)?(\d+_[a-z0-9_]+\.md)(#[^)\s]*)?\)/gi;
const hrefAttr = /href="(?:\.\.\/)?(?:\.\/)?(\d+_[a-z0-9_]+\.md)(#[^"]*)?"/gi;

function compactSlug(id: string): string {
  return id.replace(/-/g, "");
}

function classify(
  label: string,
  hash: string | undefined,
): Pick<Finding, "suggested" | "kind"> | null {
  if (!hash) {
    return null;
  }
  const raw = hash.replace(/^#/, "");
  if (!raw) {
    return null;
  }
  const fromText = slugify(label);
  if (raw === fromText) {
    return null;
  }
  const compactEqual = compactSlug(raw) === compactSlug(fromText);
  if (compactEqual) {
    return { suggested: fromText, kind: "compact-mismatch" };
  }
  if (raw.startsWith("q-") && fromText.length >= 12) {
    return { suggested: fromText, kind: "q-prefix" };
  }
  return null;
}

function scanFile(locale: string, absPath: string, relPath: string): Finding[] {
  const text = fs.readFileSync(absPath, "utf8");
  const lines = text.split("\n");
  const findings: Finding[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? "";
    for (const re of [mdLink, hrefAttr]) {
      re.lastIndex = 0;
      let match: RegExpExecArray | null;
      while ((match = re.exec(line)) !== null) {
        const label = re === mdLink ? (match[1] ?? "") : "";
        const hash =
          re === mdLink ? match[3] : (match[2] as string | undefined);
        const hashOnly = hash
          ? hash.startsWith("#")
            ? hash
            : `#${hash}`
          : undefined;
        if (!hashOnly) {
          continue;
        }
        const hit = classify(label, hashOnly);
        if (!hit) {
          continue;
        }
        findings.push({
          locale,
          file: relPath,
          line: i + 1,
          label: label || "(href)",
          hash: hashOnly ?? "",
          suggested: `#${hit.suggested}`,
          kind: hit.kind,
        });
      }
    }
  }
  return findings;
}

function walk(locale: string, dir: string, base = dir): Finding[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  let out: Finding[] = [];
  for (const ent of entries) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      out = out.concat(walk(locale, full, base));
    } else if (ent.name.endsWith(".md")) {
      out = out.concat(
        scanFile(locale, full, path.relative(base, full).replace(/\\/g, "/")),
      );
    }
  }
  return out;
}

function main() {
  const json = process.argv.includes("--json");
  const all: Finding[] = [];
  for (const locale of LOCALES) {
    const dir = path.join(ROOT, locale);
    if (!fs.existsSync(dir)) {
      console.error(`missing ${dir}`);
      process.exit(1);
    }
    all.push(...walk(locale, dir, dir));
  }

  if (json) {
    console.log(JSON.stringify(all, null, 2));
    return;
  }

  const byKind = new Map<string, number>();
  for (const f of all) {
    byKind.set(f.kind, (byKind.get(f.kind) ?? 0) + 1);
  }
  console.log(`Total findings: ${all.length}`);
  for (const [k, n] of byKind) {
    console.log(`  ${k}: ${n}`);
  }
  for (const f of all.slice(0, 200)) {
    console.log(
      `${f.locale}\t${f.file}:${f.line}\t${f.kind}\t${f.hash}\t→\t${f.suggested}\t${f.label.slice(0, 60)}`,
    );
  }
  if (all.length > 200) {
    console.log(`… and ${all.length - 200} more`);
  }
  process.exit(all.length > 0 ? 1 : 0);
}

main();
