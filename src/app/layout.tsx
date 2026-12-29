import type { Metadata } from "next";
import { Caveat, IBM_Plex_Mono, Libre_Franklin, Newsreader } from "next/font/google";
import { connection } from "next/server";
import { Footer } from "@/components/Footer";
import { PatternsProvider } from "@/components/PatternsProvider";
import { everywhere } from "@/lib/content";
import { pickPatterns } from "@/lib/pattern";
import "./globals.css";

// Crossword squares: heavy, upright capitals like a printed puzzle's fill.
const franklin = Libre_Franklin({ variable: "--font-grid", subsets: ["latin"], weight: ["800", "900"] });

// Reading: a calm newspaper serif (puzzle pages live in newspapers).
const newsreader = Newsreader({ variable: "--font-body", subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"] });

// Margin notes in red pen, used sparingly.
const caveat = Caveat({ variable: "--font-hand", subsets: ["latin"], weight: ["500", "700"] });

// Small labels: clue numbers, dates, tags.
const plexMono = IBM_Plex_Mono({ variable: "--font-mono", subsets: ["latin"], weight: ["400", "500"] });

export const metadata: Metadata = {
  title: { default: "Matthew DaSilva", template: "%s · Matthew DaSilva" },
  description: everywhere.description,
  openGraph: { type: "website", siteName: "Matthew DaSilva" },
  twitter: { card: "summary_large_image" },
};

/** Made on the server for each visit: this, and the crossword picked for it, stays from page to page. */
export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await connection();
  return (
    <html lang="en" className={`${franklin.variable} ${newsreader.variable} ${caveat.variable} ${plexMono.variable} antialiased`}>
      <head>
        {/* Listeners on the window are called in the order they were added, so this has to come before Next's (useTurning.ts). */}
        <script dangerouslySetInnerHTML={{ __html: 'addEventListener("popstate",function(e){window.onEarlyPop&&window.onEarlyPop(e)},true)' }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <PatternsProvider patterns={pickPatterns()}>{children}</PatternsProvider>
        <Footer />
      </body>
    </html>
  );
}
