"use client";

import { useEffect, useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { setClientPathname } from "../state/handbookNavStore";
import {
  dispatchHashChange,
  getHash,
  takePendingHashForPath,
} from "../utils/hash";

export function useApplyPendingHash() {
  const pathname = usePathname() ?? "/";

  useEffect(() => {
    const onPopState = () => {
      setClientPathname(window.location.pathname);
      dispatchHashChange();
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useLayoutEffect(() => {
    const hash = takePendingHashForPath(pathname);
    if (hash === null) {
      if (typeof window !== "undefined" && window.location.hash !== getHash()) {
        dispatchHashChange(false);
      }
      return;
    }
    if (hash === "") {
      if (window.location.pathname !== pathname || !window.location.hash) {
        return;
      }
      window.history.replaceState(
        window.history.state,
        "",
        `${pathname}${window.location.search}`,
      );
      dispatchHashChange();
      return;
    }
    const next = `${pathname}${hash}`;
    if (`${window.location.pathname}${window.location.hash}` !== next) {
      window.history.replaceState(window.history.state, "", next);
    }
    dispatchHashChange();
  }, [pathname]);
}
