"use client";

import {
  useHandbookSearch,
  type HandbookSearchMode,
} from "@/components/handbook/context/handbook-search-context";

function IconSearch() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
    >
      <circle
        cx="11"
        cy="11"
        r="6.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d="M16 16l4 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ModeButton({
  active,
  label,
  value,
  onSelect,
}: {
  active: boolean;
  label: string;
  value: HandbookSearchMode;
  onSelect: (mode: HandbookSearchMode) => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={() => onSelect(value)}
      className={[
        "h-6 shrink-0 rounded-md px-2 text-xs font-medium transition-colors",
        active
          ? "bg-segment-active text-foreground shadow-sm dark:shadow-none"
          : "text-muted-foreground hover:text-foreground",
      ].join(" ")}
    >
      {label}
    </button>
  );
}

export function HandbookHeaderSearch() {
  const { query, setQuery, mode, setMode } = useHandbookSearch();

  const placeholder = mode === "notes" ? "Search in notes…" : "Search topics…";

  const inputPaddingRight = "pr-3 max-sm:pr-9 sm:pr-[4.25rem] md:pr-[7.75rem]";

  return (
    <div
      className="handbook-header-search relative min-w-0 w-full max-w-none md:max-w-2xl lg:max-w-3xl"
      aria-label="Handbook search"
    >
      <label className="relative block min-w-0">
        <span className="sr-only">{placeholder}</span>
        <IconSearch />
        <input
          type="search"
          role="searchbox"
          name="handbook-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder={placeholder}
          className={[
            "h-9 w-full appearance-none rounded-lg border border-border bg-surface-muted py-1.5 pl-9 text-sm text-foreground outline-none",
            "placeholder:text-muted-foreground focus:border-zinc-400 focus:bg-surface dark:focus:border-zinc-500",
            inputPaddingRight,
            "[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none",
          ].join(" ")}
        />
      </label>
      <div
        role="radiogroup"
        aria-label="Search mode"
        className="absolute inset-y-0.5 right-0.5 flex items-center rounded-md bg-surface-muted p-0.5 max-sm:hidden sm:flex"
      >
        <ModeButton
          active={mode === "titles"}
          label="Topics"
          value="titles"
          onSelect={setMode}
        />
        <ModeButton
          active={mode === "notes"}
          label="Notes"
          value="notes"
          onSelect={setMode}
        />
      </div>
    </div>
  );
}
