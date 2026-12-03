import { renderHandbookPathname } from "@/lib/handbook/render-handbook-pathname";

/** Conspect home at `/` — locale-less URLs, no `/en` prefix. */
export default async function HomePage() {
  return renderHandbookPathname("/conspect");
}
