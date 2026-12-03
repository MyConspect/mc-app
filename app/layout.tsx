import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { HandbookShell } from "@/components/handbook/shell/handbook-shell";
import { ThemeProvider } from "@/components/theme-provider";
import { DEFAULT_CONTENT_LOCALE } from "@/lib/i18n/locales";
import { getHandbookNav } from "@/lib/nav/build-nav-for-locale";
import "./globals.css";
import "./handbook-content.css";

export const metadata: Metadata = {
  title: "MyConspect",
  description: "Study handbook",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { rows, noteSearch } = getHandbookNav(DEFAULT_CONTENT_LOCALE);

  const themeInitScript = `(function(){try{var t=localStorage.getItem("theme");var d=t==="dark"?"dark":"light";var r=document.documentElement;r.classList.add(d);r.style.colorScheme=d;}catch(e){document.documentElement.classList.add("light");}})();`;

  return (
    <html lang="en" suppressHydrationWarning className="h-full antialiased">
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="h-full overflow-hidden bg-background font-sans text-foreground">
        <ThemeProvider>
          <HandbookShell nodes={rows} noteSearch={noteSearch}>
            {children}
          </HandbookShell>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
