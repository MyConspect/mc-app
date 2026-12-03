"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type HandbookMobileSidebarContextValue = {
  open: boolean;
  openSidebar: () => void;
  closeSidebar: () => void;
  toggleSidebar: () => void;
};

const HandbookMobileSidebarContext =
  createContext<HandbookMobileSidebarContextValue | null>(null);

export function HandbookMobileSidebarProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  const openSidebar = useCallback(() => setOpen(true), []);
  const closeSidebar = useCallback(() => setOpen(false), []);
  const toggleSidebar = useCallback(() => setOpen((value) => !value), []);

  const value = useMemo(
    () => ({ open, openSidebar, closeSidebar, toggleSidebar }),
    [open, openSidebar, closeSidebar, toggleSidebar],
  );

  return (
    <HandbookMobileSidebarContext.Provider value={value}>
      {children}
    </HandbookMobileSidebarContext.Provider>
  );
}

export function useHandbookMobileSidebar(): HandbookMobileSidebarContextValue {
  const value = useContext(HandbookMobileSidebarContext);
  if (value === null) {
    throw new Error(
      "useHandbookMobileSidebar must be used within HandbookMobileSidebarProvider",
    );
  }
  return value;
}
