"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

const STORAGE_KEY = "theme";

type Theme = "light" | "dark";

type ThemeContextValue = {
  themes: Theme[];
  theme?: Theme;
  resolvedTheme?: Theme;
  setTheme: Dispatch<SetStateAction<string>>;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(theme);
  root.style.colorScheme = theme;
}

function readStoredTheme(): Theme {
  if (typeof window === "undefined") {
    return "light";
  }
  try {
    return localStorage.getItem(STORAGE_KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(readStoredTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const setTheme = useCallback<Dispatch<SetStateAction<string>>>((value) => {
    setThemeState((prev) => {
      const next =
        typeof value === "function"
          ? (value(prev ?? "light") as Theme)
          : (value as Theme);
      const resolved: Theme = next === "dark" ? "dark" : "light";
      try {
        localStorage.setItem(STORAGE_KEY, resolved);
      } catch {
        /* private mode */
      }
      applyTheme(resolved);
      return resolved;
    });
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      themes: ["light", "dark"],
      theme,
      resolvedTheme: theme,
      setTheme,
    }),
    [theme, setTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    return {
      themes: ["light", "dark"],
      setTheme: () => {},
    };
  }
  return ctx;
}
