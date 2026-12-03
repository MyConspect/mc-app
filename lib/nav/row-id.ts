/** Parsed `concept:{basename}:{conceptId}` sidebar row id. */
export function parseConceptRowId(
  rowId: string,
): { basename: string; conceptId: string } | null {
  const match = /^concept:([^:]+):(.+)$/.exec(rowId);
  if (!match) {
    return null;
  }
  return { basename: match[1], conceptId: match[2] };
}

export function isConceptRowId(rowId: string): boolean {
  return parseConceptRowId(rowId) !== null;
}
