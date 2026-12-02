import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { HandbookShell } from "@/components/handbook/shell/handbook-shell";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "MyConspect",
  description: "Study handbook",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full antialiased">
      <body className="h-full overflow-hidden bg-background font-sans text-foreground">
        <ThemeProvider>
          <HandbookShell>{children}</HandbookShell>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
