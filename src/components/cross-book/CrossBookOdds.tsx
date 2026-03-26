"use client";

import { useSingleCrossBookOdds, formatCrossBookOdds } from "@/hooks/useCrossBookOdds";
import { cn } from "@/lib/utils";

interface CrossBookOddsProps {
  ticker: string;
  className?: string;
  compact?: boolean;
}

/**
 * Component that displays cross-book odds (Pinnacle/BookMaker) for a ticker.
 */
export function CrossBookOdds({ ticker, className, compact = false }: CrossBookOddsProps) {
  const { odds, isLoading, error } = useSingleCrossBookOdds(ticker);

  if (isLoading) {
    return (
      <div className={cn("text-xs text-noir-500", className)}>
        {compact ? "..." : "Loading..."}
      </div>
    );
  }

  if (error || !odds) {
    return (
      <div className={cn("text-xs text-noir-500", className)}>
        N/A
      </div>
    );
  }

  const formatted = formatCrossBookOdds(odds);

  if (compact) {
    // Compact view: just show Pinnacle yes odds
    return (
      <div className={cn("text-xs", className)}>
        <span className="text-noir-400">PIN: </span>
        <span className={cn(
          "font-mono",
          formatted.pinnacleYes !== "N/A" ? "text-noir-200" : "text-noir-500"
        )}>
          {formatted.pinnacleYes}
        </span>
      </div>
    );
  }

  // Full view with both books
  return (
    <div className={cn("space-y-1", className)}>
      {/* Pinnacle */}
      <div className="flex items-center gap-2 text-xs">
        <span className="w-12 text-noir-400">PIN</span>
        <span className={cn(
          "w-16 text-right font-mono",
          formatted.pinnacleYes !== "N/A" ? "text-green-400" : "text-noir-500"
        )}>
          {formatted.pinnacleYes}
        </span>
        <span className="text-noir-600">/</span>
        <span className={cn(
          "w-16 text-right font-mono",
          formatted.pinnacleNo !== "N/A" ? "text-red-400" : "text-noir-500"
        )}>
          {formatted.pinnacleNo}
        </span>
      </div>

      {/* BookMaker */}
      <div className="flex items-center gap-2 text-xs">
        <span className="w-12 text-noir-400">BM</span>
        <span className={cn(
          "w-16 text-right font-mono",
          formatted.bookmakerYes !== "N/A" ? "text-green-400" : "text-noir-500"
        )}>
          {formatted.bookmakerYes}
        </span>
        <span className="text-noir-600">/</span>
        <span className={cn(
          "w-16 text-right font-mono",
          formatted.bookmakerNo !== "N/A" ? "text-red-400" : "text-noir-500"
        )}>
          {formatted.bookmakerNo}
        </span>
      </div>
    </div>
  );
}

interface CrossBookOddsCellProps {
  ticker: string;
  book: "pinnacle" | "bookmaker";
  side: "yes" | "no";
  className?: string;
}

/**
 * Table cell component for displaying a single cross-book odds value.
 */
export function CrossBookOddsCell({ ticker, book, side, className }: CrossBookOddsCellProps) {
  const { odds, isLoading, error } = useSingleCrossBookOdds(ticker);

  if (isLoading) {
    return <span className={cn("text-xs text-noir-500", className)}>...</span>;
  }

  if (error || !odds) {
    return <span className={cn("text-xs text-noir-500", className)}>N/A</span>;
  }

  const bookOdds = book === "pinnacle" ? odds.pinnacle : odds.bookmaker;
  const value = bookOdds ? (side === "yes" ? bookOdds.yes : bookOdds.no) : undefined;

  if (value === undefined) {
    return <span className={cn("text-xs text-noir-500", className)}>N/A</span>;
  }

  const formatted = value > 0 ? `+${value}` : String(value);

  return (
    <span className={cn(
      "text-xs font-mono",
      value > 0 ? "text-green-400" : "text-red-400",
      className
    )}>
      {formatted}
    </span>
  );
}

interface CrossBookOddsHeaderProps {
  className?: string;
}

/**
 * Header component for cross-book odds columns.
 */
export function CrossBookOddsHeader({ className }: CrossBookOddsHeaderProps) {
  return (
    <div className={cn("flex items-center gap-1 text-xs text-noir-400", className)}>
      <span>Sharp Odds</span>
      <span className="text-noir-600">(PIN/BM)</span>
    </div>
  );
}
