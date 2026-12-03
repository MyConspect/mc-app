import { renderHandbookPathname } from "@/lib/handbook/render-handbook-pathname";

type HandbookPathPageProps = {
  params: Promise<{ path: string[] }>;
};

export default async function HandbookPathPage({
  params,
}: HandbookPathPageProps) {
  const { path } = await params;
  return renderHandbookPathname(`/${path.join("/")}`);
}
