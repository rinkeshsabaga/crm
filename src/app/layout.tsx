import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: {
    default: "NexusCRM — AI-Agentic Sales Intelligence",
    template: "%s | NexusCRM",
  },
  description:
    "Production-grade AI-agentic CRM platform with autonomous lead enrichment, predictive scoring, and intelligent outreach workflows.",
  keywords: ["CRM", "sales intelligence", "AI agents", "lead management", "pipeline"],
  openGraph: {
    title: "NexusCRM — AI-Agentic Sales Intelligence",
    description: "Autonomous lead enrichment, predictive scoring, and pipeline management.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#0a0b12" />
      </head>
      <body className="antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
