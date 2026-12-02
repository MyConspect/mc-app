/**
 * Locked dev nav: fixture sidebar + example parse/catalog pipeline.
 * Replace with build-time output from `lib/parse` + `lib/catalog` → `lib/nav`.
 */

export {
  SIDEBAR_TEST_CHILDREN_INDEX,
  SIDEBAR_TEST_NODE_COUNT,
  SIDEBAR_TEST_NODES,
  sidebarChildren,
  sidebarChildrenIndexed,
} from "@/lib/nav/lock/sidebar-test-data";

export {
  EXAMPLE_CATALOG_TOPICS,
  EXAMPLE_NAV,
  EXAMPLE_PARSED,
  EXAMPLE_SEARCH_INDEX,
  buildNavTree,
  buildSearchIndex,
  searchCorpus,
} from "@/lib/nav/lock/example-production-pipeline";
