/**
 * Audits full PHASE1 nav: parent chain, step = parent+1, hoist quirks.
 * Run: MYCONSPECT_NOTES_ROOT=../mc-content npx tsx scripts/audit-nav-steps.ts
 */
import { PHASE1_CATALOG, SUBJECT_SNAPSHOT } from "../lib/catalog";
import { markdownBasenameForCluster } from "../lib/catalog/cluster-topic-files";
import { buildSidebarFromCatalog } from "../lib/nav/build-from-catalog";
import { SIDEBAR_TEST_NODES } from "../lib/nav/lock/sidebar-test-data";
import { loadTopicNavSlice } from "../lib/parse/load-nav-slice";

type Report = {
  pass: boolean;
  catalogNodes: number;
  sidebarRows: number;
  markdownBasenames: number;
  loadErrors: string[];
  buildError: string | null;
  missingParentCount: number;
  stepViolationCount: number;
  trackFirstChildSummary: Record<
    string,
    { childCount: number; minStep: number }
  >;
  hoistedClusterStepMismatch: string[];
  trackMarkdownWithClusterChild: string[];
  loneSingleClusterWithoutTrackMd: string[];
  hasBehaviorQuestionsUrl: boolean;
  behaviorQuestionsHrefSample: string | null;
  fixtureStepViolations: string[];
  unevenFirstChildTracks: string[];
};

function auditFixtureSteps(): string[] {
  const violations: string[] = [];
  const byId = new Map(SIDEBAR_TEST_NODES.map((r) => [r.id, r]));
  for (const row of SIDEBAR_TEST_NODES) {
    if (row.parentId === null) {
      if (row.step !== 0) {
        violations.push(`${row.id}: root step ${row.step}`);
      }
      continue;
    }
    const parent = byId.get(row.parentId);
    if (!parent) {
      violations.push(`${row.id}: missing parent ${row.parentId}`);
      continue;
    }
    if (row.step !== parent.step + 1) {
      violations.push(
        `${row.id} step ${row.step} parent ${parent.id} step ${parent.step}`,
      );
    }
  }
  return violations;
}

function subjectCountByTrack(): Map<string, number> {
  const counts = new Map<string, number>();
  for (const subject of SUBJECT_SNAPSHOT) {
    counts.set(subject.track, (counts.get(subject.track) ?? 0) + 1);
  }
  return counts;
}

function main() {
  const parsedByBasename = new Map<
    string,
    ReturnType<typeof loadTopicNavSlice>
  >();
  const basenames = [
    ...new Set(
      PHASE1_CATALOG.map((n) => n.markdownBasename).filter((b): b is string =>
        Boolean(b),
      ),
    ),
  ];

  const loadErrors: string[] = [];
  for (const basename of basenames) {
    try {
      parsedByBasename.set(basename, loadTopicNavSlice(basename, "en"));
    } catch (e) {
      loadErrors.push(`${basename}: ${e instanceof Error ? e.message : e}`);
    }
  }

  let buildError: string | null = null;
  let rows: ReturnType<typeof buildSidebarFromCatalog>["rows"] = [];
  try {
    ({ rows } = buildSidebarFromCatalog(
      PHASE1_CATALOG,
      parsedByBasename,
      "en",
    ));
  } catch (e) {
    buildError = e instanceof Error ? e.message : String(e);
  }

  const byId = new Map(rows.map((r) => [r.id, r]));
  const stepViolations: string[] = [];
  const missingParent: string[] = [];

  for (const row of rows) {
    if (row.parentId === null) {
      if (row.step !== 0) {
        stepViolations.push(`${row.id}: root step ${row.step} !== 0`);
      }
      continue;
    }
    const parent = byId.get(row.parentId);
    if (!parent) {
      missingParent.push(`${row.id}: missing parent ${row.parentId}`);
      continue;
    }
    if (row.step !== parent.step + 1) {
      stepViolations.push(
        `${row.id} step ${row.step} but parent ${row.parentId} step ${parent.step}`,
      );
    }
    if (row.step > 5) {
      stepViolations.push(`${row.id}: step ${row.step} > 5`);
    }
  }

  const trackFirstChildSummary: Report["trackFirstChildSummary"] = {};
  const unevenFirstChildTracks: string[] = [];
  const tracks = rows.filter(
    (r) => r.parentId === "sec-conspect" && r.id.startsWith("track-"),
  );
  for (const track of tracks) {
    const kids = rows.filter((r) => r.parentId === track.id);
    const minStep = kids.length > 0 ? Math.min(...kids.map((k) => k.step)) : -1;
    const trackKey = track.id.replace(/^track-/, "");
    trackFirstChildSummary[trackKey] = {
      childCount: kids.length,
      minStep,
    };
    if (kids.length > 0 && minStep !== 2) {
      unevenFirstChildTracks.push(`${track.id}: min child step ${minStep}`);
    }
  }

  const hoistedClusterStepMismatch: string[] = [];
  for (const node of PHASE1_CATALOG) {
    if (!node.id.startsWith("clu:") || !node.parentId?.startsWith("track-")) {
      continue;
    }
    const row = byId.get(node.id);
    if (!row) {
      hoistedClusterStepMismatch.push(`${node.id}: missing sidebar row`);
      continue;
    }
    if (row.step !== 2) {
      hoistedClusterStepMismatch.push(
        `${node.id}: sidebar step ${row.step} (expected 2 under ${node.parentId})`,
      );
    }
  }

  const trackMarkdownWithClusterChild: string[] = [];
  for (const node of PHASE1_CATALOG) {
    if (!node.id.startsWith("track-") || !node.markdownBasename) {
      continue;
    }
    const childCluster = PHASE1_CATALOG.find(
      (n) => n.parentId === node.id && n.id.startsWith("clu:"),
    );
    if (childCluster) {
      trackMarkdownWithClusterChild.push(
        `${node.id} has markdownBasename and child ${childCluster.id}`,
      );
    }
  }

  const subjectCounts = subjectCountByTrack();
  const loneSingleClusterWithoutTrackMd: string[] = [];
  for (const subject of SUBJECT_SNAPSHOT) {
    if ((subjectCounts.get(subject.track) ?? 0) !== 1) {
      continue;
    }
    if (subject.clusters.length !== 1) {
      continue;
    }
    const cluster = subject.clusters[0];
    const md = markdownBasenameForCluster(
      subject.track,
      subject.slug,
      cluster.id,
    );
    if (!md) {
      continue;
    }
    const trackId = `track-${subject.track}`;
    const trackNode = PHASE1_CATALOG.find((n) => n.id === trackId);
    const cluOnTrack = PHASE1_CATALOG.find(
      (n) =>
        n.parentId === trackId &&
        n.id.startsWith("clu:") &&
        n.segment === cluster.id,
    );
    const trackHasMd = Boolean(trackNode?.markdownBasename);
    if (!trackHasMd && cluOnTrack) {
      loneSingleClusterWithoutTrackMd.push(
        `${subject.track}: attachLoneClusterMarkdownToTrack expected (cluster ${cluster.id} still on track)`,
      );
    }
    if (trackHasMd && cluOnTrack) {
      trackMarkdownWithClusterChild.push(
        `${trackId}: track markdown + cluster ${cluOnTrack.id} (duplicate hop)`,
      );
    }
  }

  const behaviorQuestionsRow = rows.find((r) =>
    r.href.includes("/conspect/behavior/questions"),
  );

  const fixtureStepViolations = auditFixtureSteps();

  const report: Report = {
    pass: false,
    catalogNodes: PHASE1_CATALOG.length,
    sidebarRows: rows.length,
    markdownBasenames: basenames.length,
    loadErrors,
    buildError,
    missingParentCount: missingParent.length,
    stepViolationCount: stepViolations.length,
    trackFirstChildSummary,
    hoistedClusterStepMismatch,
    trackMarkdownWithClusterChild,
    loneSingleClusterWithoutTrackMd,
    hasBehaviorQuestionsUrl: Boolean(behaviorQuestionsRow),
    behaviorQuestionsHrefSample: behaviorQuestionsRow?.href ?? null,
    fixtureStepViolations,
    unevenFirstChildTracks,
  };

  report.pass =
    !buildError &&
    loadErrors.length === 0 &&
    missingParent.length === 0 &&
    stepViolations.length === 0 &&
    hoistedClusterStepMismatch.length === 0 &&
    trackMarkdownWithClusterChild.length === 0 &&
    loneSingleClusterWithoutTrackMd.length === 0 &&
    !report.hasBehaviorQuestionsUrl &&
    unevenFirstChildTracks.length === 0 &&
    fixtureStepViolations.length === 0;

  console.log(
    JSON.stringify(
      {
        ...report,
        stepViolations: stepViolations.slice(0, 20),
        missingParent: missingParent.slice(0, 20),
      },
      null,
      2,
    ),
  );

  if (!report.pass) {
    process.exitCode = 1;
  }
}

main();
