"use client";

import { MoonIcon, SunIcon } from "@/components/assets/icons/theme";
import { useTheme } from "@/components/theme-provider";
import { useSyncExternalStore } from "react";
import { handbookIconButtonClass } from "@/components/ui/handbook-icon-button";

function subscribeNoop() {
  return () => {};
}

function useIsClient() {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const isClient = useIsClient();

  if (!isClient) {
    return (
      <div
        className={`${handbookIconButtonClass} opacity-0 ${className}`.trim()}
        aria-hidden
      />
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      className={`${handbookIconButtonClass} ${className}`.trim()}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
    >
      {isDark ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}
