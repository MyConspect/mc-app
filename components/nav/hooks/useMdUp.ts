import { useSyncExternalStore } from "react";
import { NAV_FOLD_OPEN_MS, SIDEBAR_PIN_HOLD_MS } from "@/constants";

const MD_UP_QUERY = "(min-width: 768px)";
/** Sticky ancestor path stack needs a wide sidebar; tablet/mobile scroll normally. */
const STACK_PATH_PINS_QUERY = "(min-width: 1024px)";

function subscribeMediaQuery(
  query: string,
  onStoreChange: () => void,
): () => void {
  const mq = window.matchMedia(query);
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
}

function mediaQuery(query: string) {
  return window.matchMedia(query);
}

export function isMdUp() {
  if (typeof window === "undefined") {
    return false;
  }
  return mediaQuery(MD_UP_QUERY).matches;
}

export function isStackPathPinsViewport() {
  if (typeof window === "undefined") {
    return false;
  }
  return mediaQuery(STACK_PATH_PINS_QUERY).matches;
}

export function useMdUp() {
  return useSyncExternalStore(
    (onStoreChange) => subscribeMediaQuery(MD_UP_QUERY, onStoreChange),
    () => mediaQuery(MD_UP_QUERY).matches,
    () => false,
  );
}

export function useStackPathPins() {
  return useSyncExternalStore(
    (onStoreChange) =>
      subscribeMediaQuery(STACK_PATH_PINS_QUERY, onStoreChange),
    () => mediaQuery(STACK_PATH_PINS_QUERY).matches,
    () => false,
  );
}

/** Desktop sticky stack (≥1024px): skip fold motion to avoid row flash on track swaps. */
export function navFoldInstant(
  searching: boolean,
  stackPathPins: boolean,
  extra = false,
): boolean {
  return searching || stackPathPins || extra;
}

/** Desktop sticky stack: folds are instant — skip fold-timed side effects. */
export function sidebarFoldSettleMs(stackPathPins: boolean): number {
  return stackPathPins ? 0 : NAV_FOLD_OPEN_MS + 20;
}

export function sidebarPinHoldMs(stackPathPins: boolean): number {
  return stackPathPins ? 64 : SIDEBAR_PIN_HOLD_MS;
}
