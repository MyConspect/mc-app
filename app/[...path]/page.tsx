import { notFound } from "next/navigation";
import { ConceptTitleBar } from "@/components/handbook/concept-title-bar";
import {
  getHandbookConceptPage,
  getHandbookPageHtml,
} from "@/lib/handbook/page-html";
import { DEFAULT_CONTENT_LOCALE } from "@/lib/i18n/locales";
import { conceptPagerNeighbors } from "@/lib/nav/concept-pager";
import { getHandbookNav } from "@/lib/nav/build-nav-for-locale";

type HandbookPathPageProps = {
  params: Promise<{ path: string[] }>;
};

export default async function HandbookPathPage({
  params,
}: HandbookPathPageProps) {
  const { path } = await params;
  const pathname = `/${path.join("/")}`;
  const nav = getHandbookNav(DEFAULT_CONTENT_LOCALE);

  if (!nav.pageByHref.has(pathname)) {
    notFound();
  }

  const locale = DEFAULT_CONTENT_LOCALE;
  const concept = await getHandbookConceptPage(pathname, locale);
  if (concept) {
    const { prev, next } = conceptPagerNeighbors(nav.rows, pathname);
    return (
      <div className="handbook-page">
        <article className="concept-detail-article">
          <ConceptTitleBar title={concept.title} prev={prev} next={next} />
          <div dangerouslySetInnerHTML={{ __html: concept.bodyHtml }} />
        </article>
      </div>
    );
  }

  const html = (await getHandbookPageHtml(pathname, locale)) ?? "";

  return (
    <div className="handbook-page" dangerouslySetInnerHTML={{ __html: html }} />
  );
}
