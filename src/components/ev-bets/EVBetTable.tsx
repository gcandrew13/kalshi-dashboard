"use client";

import { EVBet, formatAmericanOdds, formatEV } from "@/lib/propprofessor-types";
import { cn } from "@/lib/utils";

interface EVBetTableProps {
  bets: EVBet[];
  isLoading?: boolean;
  className?: string;
}

export function EVBetTable({ bets, isLoading, className }: EVBetTableProps) {
  if (isLoading) {
    return (
      <div className={cn("space-y-2", className)}>
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="h-16 rounded-lg bg-noir-800/30 animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (bets.length === 0) {
    return (
      <div className={cn(
        "flex flex-col items-center justify-center py-12",
        "text-noir-400 text-sm",
        className
      )}>
        <svg
          className="w-12 h-12 mb-3 text-noir-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <p>No +EV opportunities found</p>
        <p className="text-xs text-noir-500 mt-1">Try adjusting your filters</p>
      </div>
    );
  }

  return (
    <div className={cn("overflow-x-auto", className)}>
      <table className="w-full">
        <thead>
          <tr className="text-left text-xs text-noir-400 border-b border-noir-800">
            <th className="pb-2 pl-3 font-medium">League</th>
            <th className="pb-2 font-medium">Game</th>
            <th className="pb-2 font-medium">Market</th>
            <th className="pb-2 font-medium">Selection</th>
            <th className="pb-2 font-medium">Book</th>
            <th className="pb-2 font-medium text-right">Odds</th>
            <th className="pb-2 font-medium text-right pr-3">EV</th>
          </tr>
        </thead>
        <tbody>
          {bets.map((bet) => (
            <EVBetRow key={bet.id} bet={bet} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface EVBetRowProps {
  bet: EVBet;
}

function EVBetRow({ bet }: EVBetRowProps) {
  const evClass = bet.ev >= 5 ? "text-green-400" : bet.ev >= 3 ? "text-copper-400" : "text-noir-200";

  return (
    <tr className="border-b border-noir-800/50 hover:bg-noir-800/30 transition-colors">
      <td className="py-3 pl-3">
        <span className={cn(
          "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium",
          "bg-noir-800 text-noir-200"
        )}>
          {bet.league}
        </span>
      </td>
      <td className="py-3">
        <div className="flex flex-col">
          <span className="text-sm text-noir-100">{bet.awayTeam}</span>
          <span className="text-xs text-noir-400">@ {bet.homeTeam}</span>
        </div>
      </td>
      <td className="py-3">
        <span className="text-sm text-noir-300">{bet.market}</span>
      </td>
      <td className="py-3">
        <span className="text-sm text-noir-100 font-medium">{bet.selection}</span>
      </td>
      <td className="py-3">
        <span className={cn(
          "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium",
          bet.book.toLowerCase().includes("kalshi")
            ? "bg-copper-500/20 text-copper-400"
            : "bg-noir-700 text-noir-300"
        )}>
          {bet.book}
        </span>
      </td>
      <td className="py-3 text-right">
        <span className={cn(
          "text-sm font-mono",
          bet.odds > 0 ? "text-green-400" : "text-red-400"
        )}>
          {formatAmericanOdds(bet.odds)}
        </span>
      </td>
      <td className="py-3 text-right pr-3">
        <span className={cn("text-sm font-medium", evClass)}>
          {formatEV(bet.ev)}
        </span>
      </td>
    </tr>
  );
}

interface EVBetCardProps {
  bet: EVBet;
  className?: string;
}

export function EVBetCard({ bet, className }: EVBetCardProps) {
  const evClass = bet.ev >= 5 ? "text-green-400" : bet.ev >= 3 ? "text-copper-400" : "text-noir-200";

  return (
    <div className={cn(
      "p-4 rounded-lg border transition-all",
      "bg-noir-800/50 border-noir-700 hover:border-noir-600",
      className
    )}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className={cn(
            "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium",
            "bg-noir-700 text-noir-200"
          )}>
            {bet.league}
          </span>
          {bet.isLive && (
            <span className={cn(
              "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium",
              "bg-red-500/20 text-red-400"
            )}>
              LIVE
            </span>
          )}
        </div>
        <span className={cn("text-lg font-bold", evClass)}>
          {formatEV(bet.ev)}
        </span>
      </div>

      {/* Game Info */}
      <div className="mb-3">
        <p className="text-sm text-noir-100 font-medium">
          {bet.awayTeam} @ {bet.homeTeam}
        </p>
        <p className="text-xs text-noir-400 mt-0.5">{bet.market}</p>
      </div>

      {/* Selection */}
      <div className="flex items-center justify-between pt-3 border-t border-noir-700">
        <div>
          <p className="text-sm text-noir-100 font-medium">{bet.selection}</p>
          <p className="text-xs text-noir-400">{bet.book}</p>
        </div>
        <span className={cn(
          "text-lg font-mono font-bold",
          bet.odds > 0 ? "text-green-400" : "text-red-400"
        )}>
          {formatAmericanOdds(bet.odds)}
        </span>
      </div>
    </div>
  );
}
