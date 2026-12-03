export type ClusterSnapshot = {
  id: string;
  title: string;
  /** Nested under another cluster in the same subject (matches `main` navParentSlug). */
  navParentSlug?: string;
  /** From mc-content `catalog/topic-bindings.json` when set. */
  markdownBasename?: string;
};

export type SubjectSnapshot = {
  slug: string;
  title: string;
  track: string;
  clusters: ClusterSnapshot[];
  /** Topic file on the subject row (no extra cluster hop in nav). */
  markdownBasename?: string;
};
