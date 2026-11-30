"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Concept } from "@/lib/parse";

const TopicNavConceptsContext = createContext<readonly Concept[] | null>(null);

const TopicPathConceptContext = createContext<string>("");

export function TopicNavConceptsProvider({
  concepts,
  pathConceptId = "",
  children,
}: {
  concepts: readonly Concept[];
  pathConceptId?: string;
  children: ReactNode;
}) {
  return (
    <TopicPathConceptContext.Provider value={pathConceptId}>
      <TopicNavConceptsContext.Provider value={concepts}>
        {children}
      </TopicNavConceptsContext.Provider>
    </TopicPathConceptContext.Provider>
  );
}

export function useTopicPathConceptId(): string {
  return useContext(TopicPathConceptContext);
}

export function useTopicNavConcepts(): readonly Concept[] | null {
  return useContext(TopicNavConceptsContext);
}
