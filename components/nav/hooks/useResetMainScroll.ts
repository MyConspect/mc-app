"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { resetHandbookReadingScroll } from "@/components/topic/utils/conceptScroll";
import {
  getClientPathname,
  getServerClientPathname,
  subscribeClientPathname,
} from "../state/handbookNavStore";
import { getHash, getServerHash, subscribeHash } from "../utils/hash";

export function useResetMainScroll() {
  const routerPathname = usePathname() ?? "/";
  const clientPathname = useSyncExternalStore(
    subscribeClientPathname,
    getClientPathname,
    getServerClientPathname,
  );
  const pathname = clientPathname || routerPathname;
  const hash = useSyncExternalStore(subscribeHash, getHash, getServerHash);

  useLayoutEffect(() => {
    resetHandbookReadingScroll();
  }, [pathname, hash]);
}
