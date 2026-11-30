import { redirectHandbookSection } from "./redirectHandbookSection";
import { TRACK_IDS, TOPICS, topicHref } from "./index";

type SectionRedirect = {
  readonly source: string;
  readonly destination: string;
  readonly permanent: boolean;
};

/**
 * Static replacements for `proxy.ts` unprefixed → `/conspect` or `/interviews` redirect.
 * One rule per catalog topic path (+ `:path*` for path concepts) and per track hub.
 */
export function unprefixedHandbookSectionRedirects(): readonly SectionRedirect[] {
  const rules: SectionRedirect[] = [];
  const seen = new Set<string>();

  const push = (source: string, destination: string) => {
    if (seen.has(source)) {
      return;
    }
    seen.add(source);
    rules.push({ source, destination, permanent: true });
  };

  for (const track of TRACK_IDS) {
    push(`/:locale(en|ru)/${track}`, `/:locale/conspect/${track}`);
    push(`/${track}`, `/en/conspect/${track}`);
  }

  for (const topic of TOPICS) {
    const logical = topicHref(topic);
    const section = redirectHandbookSection(topic);
    push(`/:locale(en|ru)${logical}`, `/:locale/${section}${logical}`);
    push(logical, `/en/${section}${logical}`);
    push(
      `/:locale(en|ru)${logical}/:path*`,
      `/:locale/${section}${logical}/:path*`,
    );
    push(`${logical}/:path*`, `/en/${section}${logical}/:path*`);
  }

  return rules;
}
