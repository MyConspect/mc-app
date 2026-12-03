import type { Locale } from "@/lib/i18n/locales";

export type ConceptDepthSwitchLabels = {
  readonly group: string;
  readonly quick: string;
  readonly detailed: string;
};

const LABELS: Record<Locale, ConceptDepthSwitchLabels> = {
  en: {
    group: "Reading depth",
    quick: "Quick",
    detailed: "Detailed",
  },
  ru: {
    group: "Глубина",
    quick: "Кратко",
    detailed: "Подробно",
  },
};

export function conceptDepthSwitchLabels(
  locale: Locale,
): ConceptDepthSwitchLabels {
  return LABELS[locale];
}
