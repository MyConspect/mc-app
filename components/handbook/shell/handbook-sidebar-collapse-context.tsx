"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  readSidebarCollapsed,
  writeSidebarCollapsed,
} from "@/lib/ui/sidebar-collapsed";

type HandbookSidebarCollapseContextValue = {
  pinnedCollapsed: boolean;
  hoverOpen: boolean;
  setHoverOpen: (open: boolean) => void;
  togglePinned: () => void;
};

const HandbookSidebarCollapseContext =
  createContext<HandbookSidebarCollapseContextValue | null>(null);

export function HandbookSidebarCollapseProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [pinnedCollapsed, setPinnedCollapsed] = useState(false);
  const [hoverOpen, setHoverOpenState] = useState(false);

  useEffect(() => {
    setPinnedCollapsed(readSidebarCollapsed());
  }, []);

  const setHoverOpen = useCallback(
    (open: boolean) => {
      if (!pinnedCollapsed) {
        setHoverOpenState(false);
        return;
      }
      setHoverOpenState(open);
    },
    [pinnedCollapsed],
  );

  const togglePinned = useCallback(() => {
    setPinnedCollapsed((prev) => {
      const next = !prev;
      writeSidebarCollapsed(next);
      if (!next) {
        setHoverOpenState(false);
      }
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ pinnedCollapsed, hoverOpen, setHoverOpen, togglePinned }),
    [pinnedCollapsed, hoverOpen, setHoverOpen, togglePinned],
  );

  return (
    <HandbookSidebarCollapseContext.Provider value={value}>
      {children}
    </HandbookSidebarCollapseContext.Provider>
  );
}

export function useHandbookSidebarCollapse() {
  const context = useContext(HandbookSidebarCollapseContext);
  if (!context) {
    throw new Error(
      "useHandbookSidebarCollapse must be used within HandbookSidebarCollapseProvider",
    );
  }
  return context;
}
