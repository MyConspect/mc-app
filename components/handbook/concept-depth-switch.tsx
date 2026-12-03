"use client";

import type { ConceptDepthSwitchLabels } from "@/lib/i18n/conceptDepth";
import type { ConceptDepth } from "@/lib/ui/concept-depth";

type ConceptDepthSwitchProps = {
  value: ConceptDepth;
  labels: ConceptDepthSwitchLabels;
  onChange: (depth: ConceptDepth) => void;
};

const SEGMENT =
  "min-h-7 rounded-md px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/60 dark:focus-visible:ring-zinc-500/40";

const SEGMENT_ACTIVE =
  "bg-white text-foreground shadow-sm dark:bg-zinc-800 dark:text-zinc-100";

const SEGMENT_IDLE =
  "text-muted hover:text-foreground dark:hover:text-zinc-200";

const MOBILE_BTN =
  "concept-depth-switch__toggle inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200/80 bg-zinc-100/80 text-foreground transition-colors touch-manipulation hover:bg-zinc-200/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/60 dark:border-zinc-700/80 dark:bg-zinc-900/50 dark:hover:bg-zinc-800/90 dark:focus-visible:ring-zinc-500/40";

const ICON = "size-[1.125rem] shrink-0";

function IconQuick() {
  return (
    <svg
      className={ICON}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M13 2 3 14h9l-1 8 10-12h-9z" />
    </svg>
  );
}

function IconDetailed() {
  return (
    <svg
      className={ICON}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      <path d="M8 7h8" />
      <path d="M8 11h8" />
      <path d="M8 15h5" />
    </svg>
  );
}

function ConceptDepthSwitchSegmented({
  value,
  labels,
  onChange,
}: ConceptDepthSwitchProps) {
  return (
    <div
      className="concept-depth-switch concept-depth-switch--segmented hidden shrink-0 items-center rounded-lg border border-zinc-200/80 bg-zinc-100/80 p-0.5 md:inline-flex dark:border-zinc-700/80 dark:bg-zinc-900/50"
      role="group"
      aria-label={labels.group}
    >
      {(["quick", "detailed"] as const).map((depth) => {
        const active = value === depth;
        const label = depth === "quick" ? labels.quick : labels.detailed;
        return (
          <button
            key={depth}
            type="button"
            className={`${SEGMENT}${active ? ` ${SEGMENT_ACTIVE}` : ` ${SEGMENT_IDLE}`}`}
            aria-pressed={active}
            onClick={() => onChange(depth)}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

function ConceptDepthSwitchMobileToggle({
  value,
  labels,
  onChange,
}: ConceptDepthSwitchProps) {
  const other: ConceptDepth = value === "quick" ? "detailed" : "quick";
  const otherLabel = other === "quick" ? labels.quick : labels.detailed;

  return (
    <button
      type="button"
      className={`${MOBILE_BTN} md:hidden`}
      aria-pressed={value === "detailed"}
      aria-label={`${labels.group}: ${value === "quick" ? labels.quick : labels.detailed}. Switch to ${otherLabel}.`}
      title={`${value === "quick" ? labels.quick : labels.detailed} · ${otherLabel}`}
      onClick={() => onChange(other)}
    >
      {value === "quick" ? <IconQuick /> : <IconDetailed />}
    </button>
  );
}

export function ConceptDepthSwitch(props: ConceptDepthSwitchProps) {
  return (
    <>
      <ConceptDepthSwitchMobileToggle {...props} />
      <ConceptDepthSwitchSegmented {...props} />
    </>
  );
}
