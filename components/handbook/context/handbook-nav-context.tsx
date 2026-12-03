"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getNavIndexes } from "@/lib/nav/sidebar-index";
import type { NoteSearchEntry } from "@/lib/nav/search-sidebar";
import type { SidebarRow } from "@/lib/nav/types";

type HandbookNavContextValue = {
  nodes: SidebarRow[];
  childIndex: Map<string | null, SidebarRow[]>;
  searchBlobById: Map<string, string>;
  noteSearch: readonly NoteSearchEntry[];
  setNoteSearch: (entries: readonly NoteSearchEntry[]) => void;
};

const HandbookNavContext = createContext<HandbookNavContextValue | null>(null);

export function HandbookNavProvider({
  nodes,
  noteSearch: initialNoteSearch = [],
  children,
}: {
  nodes: SidebarRow[];
  noteSearch?: readonly NoteSearchEntry[];
  children: ReactNode;
}) {
  const [noteSearch, setNoteSearchState] =
    useState<readonly NoteSearchEntry[]>(initialNoteSearch);

  const setNoteSearch = useCallback((entries: readonly NoteSearchEntry[]) => {
    setNoteSearchState(entries);
  }, []);

  const value = useMemo(() => {
    const indexes = getNavIndexes(nodes);
    return {
      nodes,
      childIndex: indexes.childIndex,
      searchBlobById: indexes.searchBlobById,
      noteSearch,
      setNoteSearch,
    };
  }, [nodes, noteSearch, setNoteSearch]);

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
