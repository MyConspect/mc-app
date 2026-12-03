/**
 * Note links often use hub shorthand (`4_react.md`) or topic splits (`3_js_async.md`)
 * that differ from catalog `markdownBasename` values.
 */
export const HUB_BASENAME_ALIASES: Record<string, string> = {
  "0_system_design": "0_system_design_architecture",
  "3_js": "3_js_core",
  "4_react": "4_react_core",
  "4_nextjs": "4_nextjs_core",
  "4_vue": "4_vue_core",
  "4_angular": "4_angular_core",
  "5_ts": "5_ts_basics",
  "5_ts_core": "5_ts_basics",
  "6_web_api": "6_web_api_rest",
  "7_special": "7_special_engineering",
  "7_special_interview": "7_special_testing_interview",
  "7_oop": "7_special_engineering",
  "9_database": "9_database_sql",
  "10_build": "10_build_ci",
  "12_message_broker": "12_message_broker_core",
  "16_cloud": "16_cloud_core",
};

/** Map a linked basename to a catalog basename when unambiguous. */
export function resolveNoteBasenameAlias(
  basename: string,
  catalogBasenames: ReadonlySet<string>,
): string {
  if (catalogBasenames.has(basename)) {
    return basename;
  }

  const hub = HUB_BASENAME_ALIASES[basename];
  if (hub && catalogBasenames.has(hub)) {
    return hub;
  }

  const children = [...catalogBasenames].filter((c) =>
    c.startsWith(`${basename}_`),
  );
  if (children.length === 1) {
    return children[0]!;
  }

  const parents = [...catalogBasenames].filter((c) =>
    basename.startsWith(`${c}_`),
  );
  if (parents.length === 1) {
    return parents[0]!;
  }

  return basename;
}
