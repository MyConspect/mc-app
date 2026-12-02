"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { getNavIndexes } from "@/lib/nav/sidebar-index";
import type { SidebarRow } from "@/lib/nav/types";

type HandbookNavContextValue = {
  nodes: SidebarRow[];
  childIndex: Map<string | null, SidebarRow[]>;
};

const HandbookNavContext = createContext<HandbookNavContextValue | null>(null);

export function HandbookNavProvider({
  nodes,
  children,
}: {
  nodes: SidebarRow[];
  children: ReactNode;
}) {
  const value = useMemo(() => {
    const { childIndex } = getNavIndexes(nodes);
    return { nodes, childIndex };
  }, [nodes]);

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
