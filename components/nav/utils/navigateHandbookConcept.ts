import {
  conceptHref,
  conceptPathHref,
  conceptIdFromPathname,
  isConceptLeafPathname,
  sameHandbookTopicPath,
  splitHref,
  splitTopicAndConceptPath,
} from "@/lib/nav";
import { localeFromPathname, withLocale } from "@/lib/i18n/paths";
import { parseHandbookHashFragment } from "@/lib/nav/handbookHash";
import { hashIdFrom } from "@/lib/nav/navUtils";
import { closeNavWhenLeafConcept } from "../context/sidebarContext";
import { isActiveHref } from "./location/active";
import { navigateHandbook } from "../navigateHandbook";
import { resolveHandbookHref } from "../state/handbookHrefResolve";
import { applySameTopicConceptPath } from "./hash";

export type NavigateHandbookConceptInput = {
  /** Catalog topic href (logical, may omit section segment). */
  topicHref: string;
  conceptId: string;
  /** Markdown `##` group dom id when the concept sits under a section row. */
  sectionId?: string;
  committedPathname: string;
  goToPath: (pathname: string) => void;
  onNavigate?: () => void;
  /** When false, hash change does not request scroll-from-hash behavior. */
  scroll?: boolean;
  /** Full handbook href; defaults to `conceptHref(topicHref, conceptId)`. */
  href?: string;
  followOptions?: { bookmarkNav?: boolean };
};

/**
 * Single entry for sidebar, search, and bookmark leaf navigations to a concept.
 */
export function navigateHandbookConcept(
  input: NavigateHandbookConceptInput,
): void {
  const {
    topicHref,
    conceptId,
    sectionId = "",
    committedPathname,
    goToPath,
    onNavigate,
    scroll = true,
    followOptions,
  } = input;
  const href = input.href ?? conceptHref(topicHref, conceptId, sectionId);

  if (isActiveHref(committedPathname, topicHref)) {
    const split = splitTopicAndConceptPath(committedPathname);
    const locale = localeFromPathname(committedPathname);
    const topicBase = split ? withLocale(locale, split.topicPath) : topicHref;
    const target =
      sectionId.length > 0 ? href : conceptPathHref(topicBase, conceptId);
    const { pathname: targetPathname } = splitHref(
      resolveHandbookHref(target, committedPathname),
    );
    const softPath =
      sectionId.length === 0 &&
      isConceptLeafPathname(targetPathname) &&
      sameHandbookTopicPath(committedPathname, targetPathname);
    if (softPath) {
      const fromConceptId =
        conceptIdFromPathname(committedPathname) ||
        hashIdFrom(typeof window !== "undefined" ? window.location.hash : "");
      applySameTopicConceptPath(
        targetPathname,
        conceptId,
        fromConceptId,
        scroll,
      );
      closeNavWhenLeafConcept(conceptId, onNavigate);
      return;
    }
    navigateHandbook(target, committedPathname, goToPath, followOptions);
    closeNavWhenLeafConcept(conceptId, onNavigate);
    return;
  }

  navigateHandbook(href, committedPathname, goToPath, followOptions);
  closeNavWhenLeafConcept(conceptId, onNavigate);
}

/** Resolve topic + concept id from a full handbook href for chrome navigators. */
export function parseConceptLeafHref(href: string): {
  topicHref: string;
  conceptId: string;
} {
  const { pathname, hash } = splitHref(href);
  const { conceptId } = parseHandbookHashFragment(hashIdFrom(hash));
  return { topicHref: pathname, conceptId };
}
