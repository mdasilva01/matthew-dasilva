"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Patterns } from "@/lib/pattern";

const Made = createContext<Patterns | null>(null);

/** The crossword picked for this visit (layout.tsx): once, not again for every page. */
export function PatternsProvider({ patterns, children }: { patterns: Patterns; children: ReactNode }) {
  return <Made value={patterns}>{children}</Made>;
}

export const usePatterns = () => useContext(Made)!;
