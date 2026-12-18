import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Ad Creation Platform",
  description:
    "One brief in, a complete ad package out — copy, image prompts, and voice script generated and refined by orchestrated AI.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="app-bg min-h-screen">{children}</body>
    </html>
  );
}
