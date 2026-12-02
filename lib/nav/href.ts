/** Full trail: `parentHref/segment` (leading slash on roots only). */
export function joinHref(parentHref: string | null, segment: string): string {
  const seg = segment.replace(/^\/+|\/+$/g, "");
  if (parentHref === null || parentHref === "") return `/${seg}`;
  return `${parentHref.replace(/\/$/, "")}/${seg}`;
}
