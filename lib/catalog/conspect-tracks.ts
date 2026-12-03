import type { CatalogNode } from "@/lib/catalog/types";

/**
 * Step-1 tracks under Conspect — order matches production `TRACKS` on `main`.
 * Subjects/topics are added per track in follow-up catalog slices.
 */
export const CONSPECT_TRACK_NODES: CatalogNode[] = [
  {
    id: "track-computer-science",
    parentId: "sec-conspect",
    step: 1,
    segment: "computer-science",
    section: "conspect",
    label: { en: "Computer Science", ru: "Computer Science" },
  },
  {
    id: "track-frontend",
    parentId: "sec-conspect",
    step: 1,
    segment: "frontend",
    section: "conspect",
    label: { en: "Frontend", ru: "Frontend" },
  },
  {
    id: "track-backend",
    parentId: "sec-conspect",
    step: 1,
    segment: "backend",
    section: "conspect",
    label: { en: "Backend", ru: "Backend" },
  },
  {
    id: "track-databases",
    parentId: "sec-conspect",
    step: 1,
    segment: "databases",
    section: "conspect",
    label: { en: "Databases", ru: "Databases" },
  },
  {
    id: "track-testing",
    parentId: "sec-conspect",
    step: 1,
    segment: "testing",
    section: "conspect",
    label: { en: "Testing", ru: "Testing" },
  },
  {
    id: "track-ai",
    parentId: "sec-conspect",
    step: 1,
    segment: "ai",
    section: "conspect",
    label: { en: "AI", ru: "AI" },
  },
  {
    id: "track-advanced",
    parentId: "sec-conspect",
    step: 1,
    segment: "advanced",
    section: "conspect",
    label: { en: "Advanced", ru: "Advanced" },
  },
  {
    id: "track-other",
    parentId: "sec-conspect",
    step: 1,
    segment: "other",
    section: "conspect",
    label: { en: "Other", ru: "Other" },
  },
];
