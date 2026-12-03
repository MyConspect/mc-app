/**
 * Policy A (sibling group) golden checks for concept title-bar pager.
 * Run: MYCONSPECT_NOTES_ROOT=../mc-content npm run audit:concept-pager
 */
import { conceptPagerNeighbors } from "../lib/nav/concept-pager";
import { getHandbookNav } from "../lib/nav/build-nav-for-locale";
import { DEFAULT_CONTENT_LOCALE } from "../lib/i18n/locales";
import { parseConceptRowId } from "../lib/nav/row-id";
import {
  getNavIndexes,
  sidebarChildrenIndexed,
} from "../lib/nav/sidebar-index";

function findConceptHref(
  topicLabel: string,
  conceptLabel: string,
): string | null {
  const nav = getHandbookNav(DEFAULT_CONTENT_LOCALE);
  const { childIndex } = getNavIndexes(nav.rows);
  const topic = nav.rows.find((r) => r.label === topicLabel);
  if (!topic) {
    return null;
  }

  const stack = [topic.id];
  while (stack.length > 0) {
    const id = stack.pop()!;
    for (const child of sidebarChildrenIndexed(childIndex, id)) {
      if (
        parseConceptRowId(child.id) &&
        child.label.toLowerCase() === conceptLabel.toLowerCase()
      ) {
        return child.href;
      }
      stack.push(child.id);
    }
  }
  return null;
}

function neighborLabel(
  nodes: ReturnType<typeof getHandbookNav>["rows"],
  pathname: string,
  which: "prev" | "next",
): string | null {
  const { prev, next } = conceptPagerNeighbors(nodes, pathname);
  const hit = which === "prev" ? prev : next;
  return hit?.label ?? null;
}

type Case = {
  concept: string;
  prev: string | null;
  next: string | null;
};

function main(): void {
  const hrefByConcept: Record<string, string | null> = {
    globalThis: findConceptHref("Variables", "globalThis"),
    Hoisting: findConceptHref("Variables", "Hoisting"),
    Rest: findConceptHref("Variables", "Rest"),
    Destructuring: findConceptHref("Variables", "Destructuring"),
  };

  if (Object.values(hrefByConcept).some((h) => !h)) {
    console.error(
      "FAIL: could not resolve Variables topic concepts (need mc-content)",
    );
    process.exit(1);
  }

  const nav = getHandbookNav(DEFAULT_CONTENT_LOCALE);

  const cases: Case[] = [
    { concept: "globalThis", prev: null, next: "Variables" },
    { concept: "Hoisting", prev: "Scope", next: null },
    { concept: "Rest", prev: null, next: "Spread" },
    { concept: "Destructuring", prev: "Spread", next: null },
  ];

  let failed = 0;
  for (const c of cases) {
    const href = hrefByConcept[c.concept]!;
    const prev = neighborLabel(nav.rows, href, "prev");
    const next = neighborLabel(nav.rows, href, "next");
    const ok = prev === c.prev && next === c.next;
    const line = `${ok ? "PASS" : "FAIL"}  ${c.concept}  ← ${prev ?? "—"}  → ${next ?? "—"}  (want ← ${c.prev ?? "—"} → ${c.next ?? "—"})`;
    console.log(line);
    if (!ok) failed += 1;
  }

  if (failed > 0) {
    process.exit(1);
  }
  console.log(`\nPolicy A: all ${cases.length} checks passed.`);
}

main();
