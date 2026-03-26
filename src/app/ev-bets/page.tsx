"use client";

import { useState } from "react";
import { useEVBets } from "@/hooks/useEVBets";
import { EVBetFilters, EVBetTable, EVBetCard } from "@/components/ev-bets";
import { useEVSettingsStore } from "@/stores/evSettingsStore";
import { cn } from "@/lib/utils";

type ViewMode = "table" | "cards";

export default function EVBetsPage() {
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [showFilters, setShowFilters] = useState(true);
  const { bets, isLoading, isFetching, error, refetch, lastUpdated } = useEVBets();
  const refreshInterval = useEVSettingsStore((state) => state.refreshIntervalSeconds);

  return (
    <div className="min-h-screen bg-noir-950">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-noir-950/95 backdrop-blur-sm border-b border-noir-800">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-noir-100">+EV Opportunities</h1>
              <p className="text-sm text-noir-400 mt-0.5">
                {bets.length} opportunities found
                {lastUpdated && (
                  <span className="ml-2 text-noir-500">
                    · Last updated {new Date(lastUpdated).toLocaleTimeString()}
                  </span>
                )}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Refresh indicator */}
              {isFetching && !isLoading && (
                <div className="flex items-center gap-2 text-xs text-noir-400">
                  <div className="w-2 h-2 rounded-full bg-copper-500 animate-pulse" />
                  Updating...
                </div>
              )}

              {/* View toggle */}
              <div className="flex rounded-lg border border-noir-700 overflow-hidden">
                <button
                  onClick={() => setViewMode("table")}
                  className={cn(
                    "px-3 py-1.5 text-xs font-medium transition-colors",
                    viewMode === "table"
                      ? "bg-copper-500/20 text-copper-400"
                      : "bg-noir-800/50 text-noir-400 hover:text-noir-200"
                  )}
                >
                  Table
                </button>
                <button
                  onClick={() => setViewMode("cards")}
                  className={cn(
                    "px-3 py-1.5 text-xs font-medium transition-colors",
                    viewMode === "cards"
                      ? "bg-copper-500/20 text-copper-400"
                      : "bg-noir-800/50 text-noir-400 hover:text-noir-200"
                  )}
                >
                  Cards
                </button>
              </div>

              {/* Filter toggle */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                  "border",
                  showFilters
                    ? "bg-copper-500/20 text-copper-400 border-copper-500/30"
                    : "bg-noir-800/50 text-noir-400 border-noir-700 hover:border-noir-600"
                )}
              >
                <span className="flex items-center gap-1.5">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                  </svg>
                  Filters
                </span>
              </button>

              {/* Manual refresh */}
              <button
                onClick={() => refetch()}
                disabled={isFetching}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                  "bg-noir-800/50 text-noir-400 border border-noir-700",
                  "hover:bg-noir-700/50 hover:text-noir-200",
                  "disabled:opacity-50 disabled:cursor-not-allowed"
                )}
              >
                <svg
                  className={cn("w-4 h-4", isFetching && "animate-spin")}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex">
        {/* Filters sidebar */}
        {showFilters && (
          <div className="w-72 flex-shrink-0 border-r border-noir-800 p-4 bg-noir-900/50">
            <div className="sticky top-24">
              <h2 className="text-sm font-medium text-noir-200 mb-4">Filters</h2>
              <EVBetFilters />

              {/* Refresh interval info */}
              <div className="mt-6 pt-4 border-t border-noir-800">
                <p className="text-xs text-noir-500">
                  Auto-refreshing every {refreshInterval}s
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Main content */}
        <div className="flex-1 p-6">
          {error && (
            <div className="mb-4 p-4 rounded-lg bg-red-500/10 border border-red-500/30">
              <p className="text-sm text-red-400">
                Error loading +EV opportunities: {error.message}
              </p>
              <button
                onClick={() => refetch()}
                className="mt-2 text-xs text-red-300 hover:text-red-200 underline"
              >
                Try again
              </button>
            </div>
          )}

          {viewMode === "table" ? (
            <EVBetTable bets={bets} isLoading={isLoading} />
          ) : (
            <div className={cn(
              "grid gap-4",
              showFilters ? "grid-cols-1 lg:grid-cols-2 xl:grid-cols-3" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            )}>
              {isLoading ? (
                [...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="h-40 rounded-lg bg-noir-800/30 animate-pulse"
                  />
                ))
              ) : bets.length === 0 ? (
                <div className="col-span-full flex flex-col items-center justify-center py-12 text-noir-400 text-sm">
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
              ) : (
                bets.map((bet) => (
                  <EVBetCard key={bet.id} bet={bet} />
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
