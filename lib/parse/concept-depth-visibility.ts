/** True when parsed concept HTML has both Quick and Detailed panes with slot content. */
export function conceptShowsDepthSwitcher(
  bodyHtml: string,
  hasOptionalDepth?: boolean,
): boolean {
  if (!hasOptionalDepth) {
    return false;
  }
  const hasQuickPane =
    /<div class="concept-depth-quick">[\s\S]*?<section class="concept-slot/.test(
      bodyHtml,
    );
  const hasDetailedPane =
    /<div class="concept-depth-detailed">[\s\S]*?<section class="concept-slot/.test(
      bodyHtml,
    );
  return hasQuickPane && hasDetailedPane;
}
