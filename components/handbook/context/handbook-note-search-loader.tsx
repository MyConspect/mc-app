"use client";

import { useEffect, useRef } from "react";
import { useHandbookNav } from "@/components/handbook/context/handbook-nav-context";
import { useHandbookSearch } from "@/components/handbook/context/handbook-search-context";
import { loadHandbookNoteSearch } from "@/lib/nav/load-note-search";

/** Fetches Notes search corpus on first Notes mode use (not on layout). */
export function HandbookNoteSearchLoader() {
  const { mode } = useHandbookSearch();
  const { noteSearch, setNoteSearch } = useHandbookNav();
  const loading = useRef(false);

  useEffect(() => {
    if (mode !== "notes" || noteSearch.length > 0 || loading.current) {
      return;
    }
    loading.current = true;
    void loadHandbookNoteSearch()
      .then(setNoteSearch)
      .finally(() => {
        loading.current = false;
      });
  }, [mode, noteSearch.length, setNoteSearch]);

  return null;
}
