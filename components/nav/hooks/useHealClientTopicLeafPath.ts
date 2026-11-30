"use client";

import { handbookLogicalPathname } from "@/lib/i18n/sectionPaths";
import { isCatalogTopicLeafPath } from "@/lib/nav/conceptPath";
import { usePathname, useRouter } from "next/navigation";
import { useLayoutEffect, useSyncExternalStore } from "react";
import {
  clearClientPathname,
  getClientPathname,
  getServerClientPathname,
  subscribeClientPathname,
} from "../state/handbookNavStore";

/** Commit client-only path updates that point at a catalog topic leaf. */
export function useHealClientTopicLeafPath() {
  const router = useRouter();
  const routerPathname = usePathname() ?? "/";
  const clientPathname = useSyncExternalStore(
    subscribeClientPathname,
    getClientPathname,
    getServerClientPathname,
  );

  useLayoutEffect(() => {
    if (!clientPathname) {
      return;
    }
    const clientLogical = handbookLogicalPathname(clientPathname);
    const routerLogical = handbookLogicalPathname(routerPathname);
    if (clientLogical === routerLogical) {
      return;
    }
    if (!isCatalogTopicLeafPath(clientPathname)) {
      return;
    }
    clearClientPathname();
    router.replace(clientPathname, { scroll: false });
  }, [clientPathname, router, routerPathname]);
}
