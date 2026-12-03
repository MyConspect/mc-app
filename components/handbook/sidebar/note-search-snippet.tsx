import { SearchQueryHighlighted } from "@/components/handbook/search/search-query-highlighted";

export { SearchQueryHighlighted };

export function NoteSearchSnippetHighlighted({
  text,
  query,
}: {
  text: string;
  query: string;
}) {
  return <SearchQueryHighlighted text={text} query={query} />;
}
