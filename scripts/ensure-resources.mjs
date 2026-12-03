import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const appRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

function resolveNotesRoot() {
  const raw = process.env.MYCONSPECT_NOTES_ROOT?.trim();
  if (raw) {
    return path.resolve(appRoot, raw);
  }
  return path.join(appRoot, "resources");
}

function hasLocaleMarkdown(notesRoot, locale) {
  const dir = path.join(notesRoot, locale);
  if (!fs.existsSync(dir)) {
    return false;
  }
  return fs.readdirSync(dir).some((name) => name.endsWith(".md"));
}

function notesReady(notesRoot) {
  return hasLocaleMarkdown(notesRoot, "en");
}

const notesRoot = resolveNotesRoot();

if (!notesReady(notesRoot)) {
  console.error(
    `ensure-resources: missing study notes (expected ${path.join(notesRoot, "en", "*.md")})`,
  );
  console.error(
    "CI: checkout mc-content and set MYCONSPECT_NOTES_ROOT. Local: see .env.example.",
  );
  process.exit(1);
}

console.log(`ensure-resources: ok (${notesRoot})`);
