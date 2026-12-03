import { normalizeSearchQuery } from "@/lib/nav/search-sidebar";

const SKIP_ANCESTOR_TAGS = new Set(["SCRIPT", "STYLE", "SVG"]);

const DEFAULT_MAX_MATCHES = 500;

function isDeniedTextHost(element: Element, root: HTMLElement): boolean {
  let current: Element | null = element;
  while (current && current !== root) {
    if (SKIP_ANCESTOR_TAGS.has(current.tagName)) {
      return true;
    }
    if (
      current.tagName === "MARK" &&
      current.classList.contains("handbook-search-hit")
    ) {
      return true;
    }
    current = current.parentElement;
  }
  return false;
}

function isTextNodeVisible(element: Element): boolean {
  if (typeof element.checkVisibility === "function") {
    return element.checkVisibility({
      checkOpacity: true,
      checkVisibilityCSS: true,
    });
  }
  const html = element as HTMLElement;
  return html.offsetParent !== null || element.getClientRects().length > 0;
}

function indicesOfNeedle(
  text: string,
  needle: string,
  budget: number,
): number[] {
  const lower = text.toLowerCase();
  const indices: number[] = [];
  let pos = 0;
  while (pos < lower.length && indices.length < budget) {
    const idx = lower.indexOf(needle, pos);
    if (idx === -1) {
      break;
    }
    indices.push(idx);
    pos = idx + needle.length;
  }
  return indices;
}

function highlightInTextNode(
  textNode: Text,
  needle: string,
  budget: number,
): number {
  const indices = indicesOfNeedle(textNode.data, needle, budget);
  if (indices.length === 0) {
    return 0;
  }

  const inCode = textNode.parentElement?.closest("code, pre");

  for (let i = indices.length - 1; i >= 0; i--) {
    const start = indices[i]!;
    const end = start + needle.length;
    if (textNode.data.length < end) {
      continue;
    }

    const range = document.createRange();
    range.setStart(textNode, start);
    range.setEnd(textNode, end);

    const mark = document.createElement("mark");
    mark.className = "handbook-search-hit";
    mark.setAttribute("data-handbook-search-hit", "");
    if (inCode) {
      mark.classList.add("handbook-search-hit--code");
    }

    try {
      range.surroundContents(mark);
    } catch {
      // Range crossed element boundaries — skip.
    }
  }

  return indices.length;
}

export function clearHandbookSearchHits(root: HTMLElement): void {
  for (const mark of root.querySelectorAll("mark.handbook-search-hit")) {
    mark.replaceWith(document.createTextNode(mark.textContent ?? ""));
  }
  root.normalize();
}

export function highlightHandbookSearchHits(
  root: HTMLElement,
  query: string,
  options?: { maxMatches?: number },
): number {
  const needle = normalizeSearchQuery(query);
  if (needle.length === 0) {
    return 0;
  }

  const maxMatches = options?.maxMatches ?? DEFAULT_MAX_MATCHES;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const textNodes: Text[] = [];

  let node: Node | null = walker.nextNode();
  while (node) {
    const text = node as Text;
    if (text.data.length === 0) {
      node = walker.nextNode();
      continue;
    }
    const parent = text.parentElement;
    if (
      !parent ||
      isDeniedTextHost(parent, root) ||
      !isTextNodeVisible(parent)
    ) {
      node = walker.nextNode();
      continue;
    }
    textNodes.push(text);
    node = walker.nextNode();
  }

  let matchCount = 0;
  for (const textNode of textNodes) {
    if (matchCount >= maxMatches) {
      break;
    }
    matchCount += highlightInTextNode(
      textNode,
      needle,
      maxMatches - matchCount,
    );
  }

  return matchCount;
}
