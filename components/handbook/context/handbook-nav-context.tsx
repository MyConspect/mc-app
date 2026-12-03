"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { getNavIndexes } from "@/lib/nav/sidebar-index";
import type { NoteSearchEntry } from "@/lib/nav/search-sidebar";
import type { SidebarRow } from "@/lib/nav/types";

type HandbookNavContextValue = {
  nodes: SidebarRow[];
  childIndex: Map<string | null, SidebarRow[]>;
  searchBlobById: Map<string, string>;
  noteSearch: readonly NoteSearchEntry[];
};

const HandbookNavContext = createContext<HandbookNavContextValue | null>(null);

export function HandbookNavProvider({
  nodes,
  noteSearch = [],
  children,
}: {
  nodes: SidebarRow[];
  noteSearch?: readonly NoteSearchEntry[];
  children: ReactNode;
}) {
  const value = useMemo(() => {
    const indexes = getNavIndexes(nodes);
    return {
      nodes,
      childIndex: indexes.childIndex,
      searchBlobById: indexes.searchBlobById,
      noteSearch,
    };
  }, [nodes, noteSearch]);

  return (
    <HandbookNavContext.Provider value={value}>
      {children}
    </HandbookNavContext.Provider>
  );
}

export function useHandbookNav(): HandbookNavContextValue {
  const value = useContext(HandbookNavContext);
  if (value === null) {
    throw new Error("useHandbookNav must be used within HandbookNavProvider");
  }
  return value;
}
