import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { HandbookShell } from "@/components/nav/handbook-shell";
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
        <HandbookShell>{children}</HandbookShell>
        <Analytics />
      </body>
    </html>
  );
}
