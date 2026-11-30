import { activeNavHashId } from "@/lib/nav/activeNavHashId";
import {
  conceptIdFromPathname,
  stripTopicLeafHashFragment,
} from "@/lib/nav/conceptPath";
import {
  handbookNavHashForOpenState,
  shouldUsePendingNavPath,
} from "@/lib/nav/pendingHighlight";
import { hashIdFrom } from "@/lib/nav/navUtils";

export type HandbookNavSelectorInput = {
  committedPathname: string;
  committedHash: string;
  pendingPathname: string;
  pendingHash: string;
  topicConcepts: readonly { readonly id: string }[] | null | undefined;
};

export type HandbookNavSelectorResult = {
  pathname: string;
  highlightPathname: string;
  hash: string;
  navOpenHash: string;
  location: { pathname: string; hash: string };
  activeConceptId: string;
};

export function selectHandbookNav(
  input: HandbookNavSelectorInput,
): HandbookNavSelectorResult {
  const {
    committedPathname,
    committedHash,
    pendingPathname,
    pendingHash,
    topicConcepts,
  } = input;
  const usePending = shouldUsePendingNavPath(
    committedPathname,
    pendingPathname,
  );
  const highlightPathname = usePending ? pendingPathname : committedPathname;
  const location = usePending
    ? { pathname: pendingPathname, hash: pendingHash }
    : { pathname: committedPathname, hash: committedHash };
  const navOpenHash = handbookNavHashForOpenState(
    committedPathname,
    committedHash,
    pendingPathname,
    pendingHash,
    usePending,
  );
  const locationPathname = usePending ? pendingPathname : committedPathname;
  const rawConceptId = stripTopicLeafHashFragment(
    locationPathname,
    hashIdFrom(navOpenHash),
  );
  const fromPath = conceptIdFromPathname(locationPathname, topicConcepts);
  const activeConceptId =
    fromPath || activeNavHashId(rawConceptId, topicConcepts);

  return {
    pathname: committedPathname,
    highlightPathname,
    hash: committedHash,
    navOpenHash,
    location,
    activeConceptId,
  };
}
