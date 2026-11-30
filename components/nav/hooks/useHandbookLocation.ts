"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useMemo, useSyncExternalStore } from "react";
import { shouldUsePendingNavPath } from "@/lib/nav/pendingHighlight";
import { useTopicNavConcepts } from "@/components/topic/context/TopicNavConceptsContext";
import { selectHandbookNav } from "../state/handbookNavSelectors";
import {
  reconcileClientPathWithRouter,
  syncPendingFromRouter,
} from "../state/handbookNavStore";
import {
  getClientPathname,
  getServerClientPathname,
  subscribeClientPathname,
} from "../state/handbookNavStore";
import {
  getHash,
  getPendingHash,
  getPendingPathname,
  getServerHash,
  getServerPendingHash,
  getServerPendingPathname,
  subscribeHash,
  subscribePendingPath,
} from "../utils/hash";

export function useHandbookLocation() {
  const routerPathname = usePathname() ?? "/";
  const clientPathname = useSyncExternalStore(
    subscribeClientPathname,
    getClientPathname,
    getServerClientPathname,
  );
  const pathname = clientPathname || routerPathname;
  const hash = useSyncExternalStore(subscribeHash, getHash, getServerHash);
  const pendingPathname = useSyncExternalStore(
    subscribePendingPath,
    getPendingPathname,
    getServerPendingPathname,
  );
  const pendingHash = useSyncExternalStore(
    subscribePendingPath,
    getPendingHash,
    getServerPendingHash,
  );
  const usePending = shouldUsePendingNavPath(pathname, pendingPathname);

  useLayoutEffect(() => {
    reconcileClientPathWithRouter(routerPathname);
    syncPendingFromRouter(
      routerPathname,
      hash,
      pendingPathname,
      pendingHash,
      usePending,
    );
  }, [routerPathname, hash, pendingPathname, pendingHash, usePending]);

  const topicConcepts = useTopicNavConcepts();
  return useMemo(
    () =>
      selectHandbookNav({
        committedPathname: pathname,
        committedHash: hash,
        pendingPathname,
        pendingHash,
        topicConcepts,
      }),
    [pathname, hash, pendingPathname, pendingHash, topicConcepts],
  );
}
