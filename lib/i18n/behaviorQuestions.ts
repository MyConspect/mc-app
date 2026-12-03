import type { SlotKind } from "@/lib/parse/slots";
import type { Locale } from "@/lib/i18n/locales";

/** RU slot labels can be ported from `main` later. */
export function behaviorSlotLabel(
  locale: Locale,
  kind: SlotKind,
): string | undefined {
  void locale;
  void kind;
  return undefined;
}
