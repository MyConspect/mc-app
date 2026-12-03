/**
 * Cross-check mc-content H1 / Intro sections vs catalog snapshot twins.
 * Run: MYCONSPECT_NOTES_ROOT=../mc-content npx tsx scripts/audit-md-title-twins.ts
 */
import { readFileSync, existsSync } from "fs";
import { join } from "path";
import { CLUSTER_MARKDOWN_BASENAME } from "../lib/catalog/cluster-topic-files";
import { SUBJECT_SNAPSHOT } from "../lib/catalog/subjects-snapshot";

const contentRoot = process.env.MYCONSPECT_NOTES_ROOT ?? "../mc-content";
const enRoot = join(contentRoot, "en");

function h1(basename: string): string | null {
  const path = join(enRoot, `${basename}.md`);
  if (!existsSync(path)) {
    return null;
  }
  const match = readFileSync(path, "utf8").match(/^#\s+(.+)$/m);
  return match ? match[1].replace(/[`*_~]/g, "").trim() : null;
}

function norm(s: string): string {
  return s.toLowerCase().replace(/\s+/g, " ").trim();
}

type TitleTwin = {
  track: string;
  subject: string;
  slug: string;
  clusterId: string;
  clusterTitle: string;
  markdownBasename?: string;
  h1: string | null;
};

type H1Mismatch = {
  mapKey: string;
  markdownBasename: string;
  subjectTitle: string;
  clusterTitle: string;
  h1: string;
};

type IntroSummaryInMd = {
  markdownBasename: string;
  mapKey: string;
  h1: string | null;
};

const titleTwins: TitleTwin[] = [];
const h1Mismatch: H1Mismatch[] = [];
const introSummary: IntroSummaryInMd[] = [];

for (const subject of SUBJECT_SNAPSHOT) {
  for (const cluster of subject.clusters) {
    const mapKey = `${subject.track}/${subject.slug}/${cluster.id}`;
    const markdownBasename = CLUSTER_MARKDOWN_BASENAME[mapKey];
    const fileTitle = markdownBasename ? h1(markdownBasename) : null;

    if (norm(subject.title) === norm(cluster.title)) {
      titleTwins.push({
        track: subject.track,
        subject: subject.title,
        slug: subject.slug,
        clusterId: cluster.id,
        clusterTitle: cluster.title,
        ...(markdownBasename ? { markdownBasename } : {}),
        h1: fileTitle,
      });
    }

    if (markdownBasename && fileTitle) {
      if (norm(fileTitle) !== norm(cluster.title)) {
        h1Mismatch.push({
          mapKey,
          markdownBasename,
          subjectTitle: subject.title,
          clusterTitle: cluster.title,
          h1: fileTitle,
        });
      }
    }
  }
}

for (const [mapKey, markdownBasename] of Object.entries(
  CLUSTER_MARKDOWN_BASENAME,
)) {
  const path = join(enRoot, `${markdownBasename}.md`);
  if (!existsSync(path)) {
    continue;
  }
  const body = readFileSync(path, "utf8");
  if (/<summary>\s*Intro\s*<\/summary>/i.test(body)) {
    introSummary.push({
      markdownBasename,
      mapKey,
      h1: h1(markdownBasename),
    });
  }
}

const subjectMarkdownTwins = SUBJECT_SNAPSHOT.filter(
  (s) => s.markdownBasename && s.clusters.length === 0,
).map((s) => ({
  track: s.track,
  subject: s.title,
  slug: s.slug,
  markdownBasename: s.markdownBasename,
  h1: s.markdownBasename ? h1(s.markdownBasename) : null,
}));

console.log(
  JSON.stringify(
    {
      titleTwinClusterCount: titleTwins.length,
      titleTwins,
      h1MismatchCount: h1Mismatch.length,
      h1Mismatch,
      introSummaryInMdCount: introSummary.length,
      introSummaryInMd: introSummary,
      subjectRowMarkdownNoClusters: subjectMarkdownTwins,
    },
    null,
    2,
  ),
);
