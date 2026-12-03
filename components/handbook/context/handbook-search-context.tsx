"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

export type HandbookSearchMode = "titles" | "notes";

type HandbookSearchContextValue = {
  query: string;
  setQuery: Dispatch<SetStateAction<string>>;
  mode: HandbookSearchMode;
  setMode: Dispatch<SetStateAction<HandbookSearchMode>>;
};

const HandbookSearchContext = createContext<HandbookSearchContextValue | null>(
  null,
);

export function HandbookSearchProvider({ children }: { children: ReactNode }) {
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<HandbookSearchMode>("titles");

  const value = useMemo(
    () => ({ query, setQuery, mode, setMode }),
    [query, mode],
  );

  return (
    <HandbookSearchContext.Provider value={value}>
      {children}
    </HandbookSearchContext.Provider>
  );
}

export function useHandbookSearch(): HandbookSearchContextValue {
  const value = useContext(HandbookSearchContext);
  if (value === null) {
    throw new Error(
      "useHandbookSearch must be used within HandbookSearchProvider",
    );
  }
  return value;
}
