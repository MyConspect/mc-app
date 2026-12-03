/**
 * Nav vs page renderer checks. Run from mc-app:
 *   MYCONSPECT_NOTES_ROOT=../mc-content npx tsx scripts/verify-handbook-pages.ts
 */
import {
  getHandbookConceptPage,
  getHandbookPageHtml,
} from "@/lib/handbook/page-html";
import { getHandbookNav } from "@/lib/nav/build-nav-for-locale";
import { isConceptRowId } from "@/lib/nav/row-id";
import { findRowByHref } from "@/lib/nav/sidebar-index";
import { PHASE1_CATALOG } from "@/lib/catalog";
import { markdownBasenameForCluster } from "@/lib/catalog/cluster-topic-files";
import { getSubjectSnapshot } from "@/lib/catalog/topic-bindings";
import { DEFAULT_CONTENT_LOCALE } from "@/lib/i18n/locales";
import {
  buildChildrenIndex,
  sidebarChildrenIndexed,
} from "@/lib/nav/sidebar-index";

const locale = DEFAULT_CONTENT_LOCALE;
const nav = getHandbookNav(locale);

const failures: string[] = [];

const subjectSnapshot = getSubjectSnapshot();
for (const subject of subjectSnapshot) {
  if (subject.markdownBasename || subject.clusters.length > 0) {
    continue;
  }
  const mappedBasename =
    markdownBasenameForCluster(subject.track, subject.slug, "hub") ??
    markdownBasenameForCluster(subject.track, subject.slug, "lifecycle");
  if (!mappedBasename) {
    continue;
  }
  const subjectId = `subj:${subject.track}:${subject.slug}`;
  const row = nav.rows.find((r) => r.id === subjectId);
  const page = row ? nav.pageByHref.get(row.href) : undefined;
  if (page?.html?.includes("No topics yet")) {
    failures.push(`subject missing content: ${row?.href ?? subjectId}`);
  }
}

const childIndex = buildChildrenIndex(nav.rows);
for (const node of PHASE1_CATALOG) {
  if (!node.markdownBasename || !node.id.startsWith("subj:")) {
    continue;
  }
  const row = nav.rows.find((r) => r.id === node.id);
  if (!row) {
    continue;
  }
  const kids = sidebarChildrenIndexed(childIndex, row.id);
  const hasConceptChild = kids.some((k) => isConceptRowId(k.id));
  if (!hasConceptChild) {
    failures.push(`subject markdown but no concepts: ${row.href}`);
  }
}

for (const row of nav.rows) {
  if (!isConceptRowId(row.id)) {
    continue;
  }
  const stored = nav.pageByHref.get(row.href);
  if (!stored || stored.title !== row.label) {
    failures.push(
      `concept stored page: ${row.href} title=${stored?.title ?? "?"} label=${row.label}`,
    );
  }
  if (stored?.html?.includes("No topics yet")) {
    failures.push(`concept hub html in pageByHref: ${row.href}`);
  }
}

for (const [href, page] of nav.pageByHref) {
  const row = findRowByHref(nav.rows, href);
  if (!row || isConceptRowId(row.id)) {
    continue;
  }
  if (
    (row.id.startsWith("subj:") || row.id.startsWith("clu:")) &&
    page.html?.includes("handbook-hub-list") &&
    page.title !== row.label
  ) {
    failures.push(
      `topic hub title: ${href} page=${page.title} nav=${row.label}`,
    );
  }
}

async function checkDynamicConcepts() {
  const shallow = nav.rows.filter((r) => isConceptRowId(r.id) && r.step < 5);
  const picks = new Map<number, (typeof shallow)[0]>();
  for (const row of shallow) {
    if (!picks.has(row.step)) {
      picks.set(row.step, row);
    }
  }
  picks.set(
    3,
    shallow.find((r) => r.href.includes("/intro/programming")) ?? picks.get(3)!,
  );
  const sample = [...picks.values()].filter(Boolean);

  for (const row of sample) {
    const concept = await getHandbookConceptPage(row.href, locale);
    const html = await getHandbookPageHtml(row.href, locale);
    if (!concept || concept.title !== row.label) {
      failures.push(`getHandbookConceptPage: ${row.href} step=${row.step}`);
    }
    if (html?.includes("No topics yet")) {
      failures.push(
        `getHandbookPageHtml hub leak: ${row.href} step=${row.step}`,
      );
    }
  }

  if (failures.length > 0) {
    console.error(`verify-handbook-pages: ${failures.length} failure(s)\n`);
    for (const line of failures) {
      console.error(`  - ${line}`);
    }
    process.exit(1);
  }

  const conceptCount = nav.rows.filter((r) => isConceptRowId(r.id)).length;
  const shallowConcepts = nav.rows.filter(
    (r) => isConceptRowId(r.id) && r.step < 5,
  ).length;
  console.log(
    `verify-handbook-pages: ok (${conceptCount} concepts, ${shallowConcepts} with step < 5 sampled)`,
  );
}

checkDynamicConcepts();
