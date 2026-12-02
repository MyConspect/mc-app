import {
  materializeSidebarRows,
  type SidebarRowDraft,
} from "@/lib/nav/build-sidebar-rows";
import {
  buildChildrenIndex,
  sidebarChildren,
  sidebarChildrenIndexed,
} from "@/lib/nav/sidebar-index";

/**
 * Sidebar fixture: hand tree + bulk generators + up to 30 siblings per step.
 * Tree: parentId → id; `href` from `materializeSidebarRows` + `joinHref` at load.
 */
const SIDEBAR_HAND_DRAFTS: SidebarRowDraft[] = [
  {
    id: "sec-conspect",
    step: 0,
    label: "Conspect",
    parentId: null,
    section: "conspect",
    segment: "conspect",
  },
  {
    id: "track-frontend",
    step: 1,
    label: "Frontend",
    parentId: "sec-conspect",
    section: "conspect",
    segment: "frontend",
  },
  {
    id: "subj-core",
    step: 2,
    label: "Core",
    parentId: "track-frontend",
    section: "conspect",
    segment: "core",
  },
  {
    id: "topic-wp",
    step: 3,
    label: "Work Principles",
    parentId: "subj-core",
    section: "conspect",
    segment: "work-principles",
  },
  {
    id: "grp-design",
    step: 4,
    label: "Design principles",
    parentId: "topic-wp",
    section: "conspect",
    segment: "design-principles",
  },
  {
    id: "grp-solid",
    step: 4,
    label: "SOLID",
    parentId: "topic-wp",
    section: "conspect",
    segment: "solid",
  },
  {
    id: "concept:srp",
    step: 5,
    label: "Single responsibility",
    parentId: "grp-solid",
    section: "conspect",
    segment: "srp",
  },
  {
    id: "subj-html",
    step: 2,
    label: "HTML",
    parentId: "track-frontend",
    section: "conspect",
    segment: "html",
  },
  {
    id: "topic-html-doc",
    step: 3,
    label: "Document structure",
    parentId: "subj-html",
    section: "conspect",
    segment: "document-structure",
  },
  {
    id: "grp-semantics",
    step: 4,
    label: "Semantics",
    parentId: "topic-html-doc",
    section: "conspect",
    segment: "semantics",
  },
  {
    id: "concept:headings",
    step: 5,
    label: "Headings outline",
    parentId: "grp-semantics",
    section: "conspect",
    segment: "headings",
  },
  {
    id: "concept:landmarks",
    step: 5,
    label: "Landmark regions",
    parentId: "grp-semantics",
    section: "conspect",
    segment: "landmarks",
  },
  {
    id: "concept:forms",
    step: 5,
    label: "Forms & labels",
    parentId: "grp-semantics",
    section: "conspect",
    segment: "forms",
  },
  {
    id: "subj-css",
    step: 2,
    label: "CSS",
    parentId: "track-frontend",
    section: "conspect",
    segment: "css",
  },
  {
    id: "topic-box",
    step: 3,
    label: "Box model",
    parentId: "subj-css",
    section: "conspect",
    segment: "box-model",
  },
  {
    id: "concept:margin-collapse",
    step: 5,
    label: "Margin collapse",
    parentId: "topic-box",
    section: "conspect",
    segment: "margin-collapse",
  },
  {
    id: "track-backend",
    step: 1,
    label: "Backend",
    parentId: "sec-conspect",
    section: "conspect",
    segment: "backend",
  },
  {
    id: "subj-node",
    step: 2,
    label: "Node.js",
    parentId: "track-backend",
    section: "conspect",
    segment: "nodejs",
  },
  {
    id: "topic-event",
    step: 3,
    label: "Event loop",
    parentId: "subj-node",
    section: "conspect",
    segment: "event-loop",
  },
  {
    id: "grp-phases",
    step: 4,
    label: "Phases",
    parentId: "topic-event",
    section: "conspect",
    segment: "phases",
  },
  {
    id: "concept:timers",
    step: 5,
    label: "Timers",
    parentId: "grp-phases",
    section: "conspect",
    segment: "timers",
  },
  {
    id: "concept:microtasks",
    step: 5,
    label: "Microtasks",
    parentId: "grp-phases",
    section: "conspect",
    segment: "microtasks",
  },
  {
    id: "concept:macrotasks",
    step: 5,
    label: "Macrotasks",
    parentId: "grp-phases",
    section: "conspect",
    segment: "macrotasks",
  },
  {
    id: "sec-interviews",
    step: 0,
    label: "Interviews",
    parentId: null,
    section: "interviews",
    segment: "interviews",
  },
  {
    id: "track-behavior",
    step: 1,
    label: "Behavior",
    parentId: "sec-interviews",
    section: "interviews",
    segment: "behavior",
  },
  {
    id: "topic-js-int",
    step: 3,
    label: "JavaScript questions",
    parentId: "track-behavior",
    section: "interviews",
    segment: "js",
  },
  {
    id: "concept:closures",
    step: 5,
    label: "Closures",
    parentId: "topic-js-int",
    section: "interviews",
    segment: "closures",
  },
];

/** Max sibling rows per sidebar `step` in this fixture (scroll / sticky stress). */
const FIXTURE_SIBLINGS_PER_STEP = 30;

const BULK_CONSPECT_TRACKS = [
  { id: "databases", label: "Databases", segment: "databases" },
  { id: "devops", label: "DevOps", segment: "devops" },
  { id: "security", label: "Security", segment: "security" },
] as const;

const BULK_INTERVIEW_TRACKS = [
  { id: "system-design", label: "System design", segment: "system-design" },
] as const;

const BULK_SUBJECTS_PER_TRACK = FIXTURE_SIBLINGS_PER_STEP;
const BULK_TOPICS_PER_SUBJECT = 2;
const BULK_GROUPS_PER_TOPIC = 2;
const BULK_CONCEPTS_PER_GROUP = 4;
const BULK_INTERVIEW_TOPICS = FIXTURE_SIBLINGS_PER_STEP;
const BULK_INTERVIEW_QUESTIONS = FIXTURE_SIBLINGS_PER_STEP;

const CONCEPT_TITLES = [
  "Overview",
  "Patterns",
  "Tradeoffs",
  "Pitfalls",
  "Checklist",
  "Examples",
] as const;

const DESIGN_PRINCIPLES_LEAF_COUNT = 100;

const DESIGN_PRINCIPLES_FIRST = [
  { id: "concept:dry", label: "DRY", segment: "dry" },
  { id: "concept:kiss", label: "KISS", segment: "kiss" },
  { id: "concept:yagni", label: "YAGNI", segment: "yagni" },
] as const;

type PadSiblingDraftOpts = {
  parentId: string;
  step: SidebarRowDraft["step"];
  section: SidebarRowDraft["section"];
  existingCount: number;
  idPrefix: string;
  labelPrefix: string;
  segmentPrefix: string;
};

/** Pad one parent to `FIXTURE_SIBLINGS_PER_STEP` children (hand-tree stress). */
function padSiblingsToMax(opts: PadSiblingDraftOpts): SidebarRowDraft[] {
  const out: SidebarRowDraft[] = [];
  for (let i = opts.existingCount; i < FIXTURE_SIBLINGS_PER_STEP; i++) {
    const n = i + 1;
    out.push({
      id: `${opts.idPrefix}-${n}`,
      step: opts.step,
      label: `${opts.labelPrefix} ${n}`,
      parentId: opts.parentId,
      section: opts.section,
      segment: `${opts.segmentPrefix}-${n}`,
    });
  }
  return out;
}

/** Conspect step-1 tracks: hand Frontend/Backend + bulk + generated up to 30. */
function generateConspectTracksToMax(
  handTrackCount: number,
  bulkTrackCount: number,
): SidebarRowDraft[] {
  const out: SidebarRowDraft[] = [];
  const existing = handTrackCount + bulkTrackCount;
  for (let i = existing; i < FIXTURE_SIBLINGS_PER_STEP; i++) {
    const n = i + 1;
    out.push({
      id: `track-conspect-pad-${n}`,
      step: 1,
      label: `Track ${n}`,
      parentId: "sec-conspect",
      section: "conspect",
      segment: `track-${n}`,
    });
  }
  return out;
}

function generateHandTreeSiblingPads(): SidebarRowDraft[] {
  return [
    ...padSiblingsToMax({
      parentId: "track-frontend",
      step: 2,
      section: "conspect",
      existingCount: 3,
      idPrefix: "subj-frontend-pad",
      labelPrefix: "Subject",
      segmentPrefix: "subject",
    }),
    ...padSiblingsToMax({
      parentId: "subj-core",
      step: 3,
      section: "conspect",
      existingCount: 1,
      idPrefix: "topic-core-pad",
      labelPrefix: "Topic",
      segmentPrefix: "topic",
    }),
    ...padSiblingsToMax({
      parentId: "topic-wp",
      step: 4,
      section: "conspect",
      existingCount: 2,
      idPrefix: "grp-wp-pad",
      labelPrefix: "Group",
      segmentPrefix: "group",
    }),
    ...padSiblingsToMax({
      parentId: "grp-solid",
      step: 5,
      section: "conspect",
      existingCount: 1,
      idPrefix: "concept-solid-pad",
      labelPrefix: "SOLID note",
      segmentPrefix: "solid-note",
    }),
    ...padSiblingsToMax({
      parentId: "track-behavior",
      step: 3,
      section: "interviews",
      existingCount: 1,
      idPrefix: "topic-behavior-pad",
      labelPrefix: "Q&A set",
      segmentPrefix: "set",
    }),
  ];
}

function generateInterviewTracksToMax(
  handTrackCount: number,
  bulkTrackCount: number,
): SidebarRowDraft[] {
  const out: SidebarRowDraft[] = [];
  const existing = handTrackCount + bulkTrackCount;
  for (let i = existing; i < FIXTURE_SIBLINGS_PER_STEP; i++) {
    const n = i + 1;
    out.push({
      id: `track-interviews-pad-${n}`,
      step: 1,
      label: `Interview track ${n}`,
      parentId: "sec-interviews",
      section: "interviews",
      segment: `track-${n}`,
    });
  }
  return out;
}

/** Stress list under hand-written `grp-design` (Design principles). */
function generateDesignPrinciplesStressDrafts(): SidebarRowDraft[] {
  const out: SidebarRowDraft[] = [];
  for (let i = 0; i < DESIGN_PRINCIPLES_LEAF_COUNT; i++) {
    const preset = DESIGN_PRINCIPLES_FIRST[i];
    if (preset) {
      out.push({
        id: preset.id,
        step: 5,
        label: preset.label,
        parentId: "grp-design",
        section: "conspect",
        segment: preset.segment,
      });
    } else {
      const n = i + 1;
      out.push({
        id: `concept:design-stress-${n}`,
        step: 5,
        label: `Principle ${n}`,
        parentId: "grp-design",
        section: "conspect",
        segment: `principle-${n}`,
      });
    }
  }
  return out;
}

function generateBulkConspectDrafts(): SidebarRowDraft[] {
  const out: SidebarRowDraft[] = [];

  for (const track of BULK_CONSPECT_TRACKS) {
    const trackId = `track-${track.id}`;
    out.push({
      id: trackId,
      step: 1,
      label: track.label,
      parentId: "sec-conspect",
      section: "conspect",
      segment: track.segment,
    });

    for (let s = 0; s < BULK_SUBJECTS_PER_TRACK; s++) {
      const subjId = `subj-${track.id}-${s}`;
      out.push({
        id: subjId,
        step: 2,
        label: `${track.label} · area ${s + 1}`,
        parentId: trackId,
        section: "conspect",
        segment: `area-${s + 1}`,
      });

      for (let t = 0; t < BULK_TOPICS_PER_SUBJECT; t++) {
        const topicId = `topic-${track.id}-${s}-${t}`;
        out.push({
          id: topicId,
          step: 3,
          label: `Topic ${s + 1}.${t + 1}`,
          parentId: subjId,
          section: "conspect",
          segment: `topic-${t + 1}`,
        });

        for (let g = 0; g < BULK_GROUPS_PER_TOPIC; g++) {
          const grpId = `grp-${track.id}-${s}-${t}-${g}`;
          out.push({
            id: grpId,
            step: 4,
            label: `Section ${String.fromCharCode(65 + g)}`,
            parentId: topicId,
            section: "conspect",
            segment: `section-${g + 1}`,
          });

          for (let c = 0; c < BULK_CONCEPTS_PER_GROUP; c++) {
            const title = CONCEPT_TITLES[c % CONCEPT_TITLES.length];
            out.push({
              id: `concept:${track.id}-${s}-${t}-${g}-${c}`,
              step: 5,
              label: `${title} ${c + 1}`,
              parentId: grpId,
              section: "conspect",
              segment: `item-${c + 1}`,
            });
          }
        }
      }
    }
  }

  return out;
}

function generateBulkInterviewDrafts(): SidebarRowDraft[] {
  const out: SidebarRowDraft[] = [];

  for (const track of BULK_INTERVIEW_TRACKS) {
    const trackId = `track-int-${track.id}`;
    out.push({
      id: trackId,
      step: 1,
      label: track.label,
      parentId: "sec-interviews",
      section: "interviews",
      segment: track.segment,
    });

    for (let t = 0; t < BULK_INTERVIEW_TOPICS; t++) {
      const topicId = `topic-int-${track.id}-${t}`;
      out.push({
        id: topicId,
        step: 3,
        label: `Q&A set ${t + 1}`,
        parentId: trackId,
        section: "interviews",
        segment: `set-${t + 1}`,
      });

      for (let c = 0; c < BULK_INTERVIEW_QUESTIONS; c++) {
        const title = CONCEPT_TITLES[c % CONCEPT_TITLES.length];
        out.push({
          id: `concept:int-${track.id}-${t}-${c}`,
          step: 5,
          label: `${title} Q${c + 1}`,
          parentId: topicId,
          section: "interviews",
          segment: `q-${c + 1}`,
        });
      }
    }
  }

  return out;
}

const SIDEBAR_TEST_DRAFTS: SidebarRowDraft[] = [
  ...SIDEBAR_HAND_DRAFTS,
  ...generateDesignPrinciplesStressDrafts(),
  ...generateHandTreeSiblingPads(),
  ...generateBulkConspectDrafts(),
  ...generateConspectTracksToMax(2, BULK_CONSPECT_TRACKS.length),
  ...generateBulkInterviewDrafts(),
  ...generateInterviewTracksToMax(1, BULK_INTERVIEW_TRACKS.length),
];

export const SIDEBAR_TEST_NODES = materializeSidebarRows(SIDEBAR_TEST_DRAFTS);

export const SIDEBAR_TEST_NODE_COUNT = SIDEBAR_TEST_NODES.length;

export const SIDEBAR_TEST_CHILDREN_INDEX =
  buildChildrenIndex(SIDEBAR_TEST_NODES);

export { sidebarChildren, sidebarChildrenIndexed };
