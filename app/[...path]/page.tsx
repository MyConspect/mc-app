import { notFound } from "next/navigation";
import { ConceptDetailArticle } from "@/components/handbook/concept-detail-article";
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
        <ConceptDetailArticle
          title={concept.title}
          bodyHtml={concept.bodyHtml}
          showDepthSwitcher={concept.showDepthSwitcher}
          locale={locale}
          prev={prev}
          next={next}
        />
      </div>
    );
  }

  const html = (await getHandbookPageHtml(pathname, locale)) ?? "";

  return (
    <div className="handbook-page" dangerouslySetInnerHTML={{ __html: html }} />
  );
}
