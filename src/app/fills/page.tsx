"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useFills } from "@/hooks/useFills";
import { FillContextBadge } from "@/components/fill-context";
import { useFilterStore, DateRangePreset } from "@/stores/filterStore";
import { formatCurrency, formatDate } from "@/lib/utils";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.03,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: [0.25, 0.1, 0.25, 1],
    },
  },
};

const FILLS_PER_PAGE = 100;

export default function FillsPage() {
  const { fills, stats: fillStats, isLoading, error } = useFills();
  const {
    fillDateRange,
    setFillDateRange,
    fillSearchQuery,
    setFillSearchQuery,
    showSettledFills,
    setShowSettledFills
  } = useFilterStore();

  const [currentPage, setCurrentPage] = React.useState(1);

  // Reset to page 1 when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [fillDateRange, fillSearchQuery, showSettledFills]);

  // Calculate pagination
  const totalPages = Math.ceil(fills.length / FILLS_PER_PAGE);
  const paginatedFills = React.useMemo(() => {
    const start = (currentPage - 1) * FILLS_PER_PAGE;
    return fills.slice(start, start + FILLS_PER_PAGE);
  }, [fills, currentPage]);

  // Generate page numbers to display
  const pageNumbers = React.useMemo(() => {
    const pages: (number | "...")[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push("...");
      for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
        pages.push(i);
      }
      if (currentPage < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  }, [currentPage, totalPages]);

  // Use stats from hook
  const stats = {
    total: fillStats.totalTrades,
    totalFees: fillStats.totalFees,
    totalVolume: fillStats.totalVolume,
  };

  const dateRangeOptions: { value: DateRangePreset; label: string }[] = [
    { value: "today", label: "TODAY" },
    { value: "7d", label: "7D" },
    { value: "30d", label: "30D" },
    { value: "90d", label: "90D" },
    { value: "all", label: "ALL TIME" },
  ];

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <Card className="p-6 text-center">
          <p className="text-loss-400">Failed to load fills</p>
          <p className="text-sm text-noir-500 mt-2">{String(error)}</p>
        </Card>
      </div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Page header */}
      <motion.div variants={itemVariants} className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-serif text-noir-100">Fill History</h1>
          <p className="text-sm text-noir-500 mt-0.5">
            {stats.total} fills recorded
          </p>
        </div>

        {/* Date range filter tabs */}
        <div className="flex items-center gap-1 p-1 rounded-lg bg-noir-800/50 border border-noir-700/50">
          {dateRangeOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => setFillDateRange(option.value)}
              className={cn(
                "px-3 py-1.5 text-xs font-mono uppercase tracking-wider rounded-md",
                "transition-all duration-200",
                fillDateRange === option.value
                  ? "bg-copper-500/20 text-copper-400"
                  : "text-noir-500 hover:text-noir-300"
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Search and filters row */}
      <motion.div variants={itemVariants} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Search input */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-noir-500" />
          <input
            type="text"
            placeholder="Search ticker, market, or order ID..."
            value={fillSearchQuery}
            onChange={(e) => setFillSearchQuery(e.target.value)}
            className={cn(
              "pl-10 pr-4 py-2 w-full sm:w-72",
              "bg-noir-800/50 border border-noir-700/50 rounded-lg",
              "text-sm text-noir-200 placeholder:text-noir-500",
              "focus:outline-none focus:border-copper-500/50"
            )}
          />
        </div>

        {/* Show settled toggle */}
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={showSettledFills}
            onChange={(e) => setShowSettledFills(e.target.checked)}
            className="sr-only"
          />
          <div
            className={cn(
              "w-9 h-5 rounded-full transition-colors",
              showSettledFills ? "bg-copper-500/30" : "bg-noir-700"
            )}
          >
            <div
              className={cn(
                "w-4 h-4 mt-0.5 rounded-full transition-transform",
                showSettledFills
                  ? "translate-x-4.5 bg-copper-400"
                  : "translate-x-0.5 bg-noir-400"
              )}
            />
          </div>
          <span className="text-xs font-mono text-noir-400 uppercase tracking-wider">
            Show Settled
          </span>
        </label>
      </motion.div>

      {/* Summary stats */}
      <motion.div variants={itemVariants}>
        <Card variant="elevated" className="p-4">
          <div className="flex items-center gap-6 lg:gap-8">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-noir-500">
                Total Fills
              </span>
              <p className="text-xl font-mono text-noir-100">{stats.total}</p>
            </div>
            <div className="h-8 w-px bg-gradient-to-b from-transparent via-noir-600 to-transparent" />
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-noir-500">
                Total Volume
              </span>
              <p className="text-xl font-mono text-copper-400">
                {formatCurrency(stats.totalVolume)}
              </p>
            </div>
            <div className="h-8 w-px bg-gradient-to-b from-transparent via-noir-600 to-transparent" />
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-noir-500">
                Total Fees
              </span>
              <p className="text-xl font-mono text-noir-400">
                {formatCurrency(stats.totalFees)}
              </p>
            </div>
            {totalPages > 1 && (
              <>
                <div className="h-8 w-px bg-gradient-to-b from-transparent via-noir-600 to-transparent" />
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-noir-500">
                    Page
                  </span>
                  <p className="text-xl font-mono text-noir-300">
                    {currentPage} / {totalPages}
                  </p>
                </div>
              </>
            )}
          </div>
        </Card>
      </motion.div>

      {/* Fills list */}
      {isLoading ? (
        <div className="space-y-2">
          {[...Array(10)].map((_, i) => (
            <Card key={i} className="p-4 animate-pulse">
              <div className="flex items-center gap-4">
                <div className="h-6 w-12 bg-noir-700 rounded" />
                <div className="flex-1">
                  <div className="h-4 w-48 bg-noir-700 rounded mb-2" />
                  <div className="h-3 w-32 bg-noir-800 rounded" />
                </div>
                <div className="h-4 w-16 bg-noir-700 rounded" />
              </div>
            </Card>
          ))}
        </div>
      ) : fills.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-noir-500">No fills found</p>
        </Card>
      ) : (
        <motion.div variants={containerVariants} className="space-y-2">
          {paginatedFills.map((fill, index) => (
            <motion.div key={fill.fill_id || `${fill.ticker}-${fill.created_time}-${index}`} variants={itemVariants}>
              <Card className="p-4 hover:border-noir-600 transition-colors">
                <div className="flex items-center gap-4">
                  {/* Side and action */}
                  <div className="flex flex-col items-center gap-1">
                    <Badge
                      variant={fill.side === "yes" ? "yes" : "no"}
                      size="sm"
                    >
                      {fill.side?.toUpperCase()}
                    </Badge>
                    <span
                      className={cn(
                        "text-[10px] font-mono uppercase",
                        fill.action === "buy" ? "text-profit-400" : "text-loss-400"
                      )}
                    >
                      {fill.action}
                    </span>
                  </div>

                  {/* Fill details */}
                  <div className="flex-1 min-w-0">
                    <span className="text-sm text-noir-200 truncate block">
                      {fill.market_title || fill.ticker}
                    </span>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-noir-500 font-mono">
                        {fill.count} @ {fill.price}¢
                      </span>
                      <span className="text-xs text-noir-600">·</span>
                      <span className="text-xs text-noir-500 font-mono">
                        Fee: {formatCurrency(fill.fees ?? 0)}
                      </span>
                      {fill.market_status && (
                        <>
                          <span className="text-xs text-noir-600">·</span>
                          <span className={cn(
                            "text-xs font-mono uppercase",
                            fill.market_status === "settled" ? "text-noir-500" : "text-copper-400"
                          )}>
                            {fill.market_status}
                          </span>
                        </>
                      )}
                      {fill.created_time && (
                        <>
                          <span className="text-xs text-noir-600">·</span>
                          <span className="text-xs text-noir-500">
                            {formatDate(fill.created_time)}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Fill Context Badge */}
                  {fill.fill_id && (
                    <div className="flex items-center">
                      <FillContextBadge
                        fillId={fill.fill_id}
                        accountId={fill.account_id}
                      />
                    </div>
                  )}

                  {/* Total cost */}
                  <div className="text-right">
                    <span className="text-sm font-mono text-noir-200">
                      {formatCurrency(fill.count * fill.price)}
                    </span>
                    {fill.is_taker !== undefined && (
                      <span
                        className={cn(
                          "block text-[10px] font-mono uppercase mt-0.5",
                          fill.is_taker ? "text-copper-400" : "text-noir-500"
                        )}
                      >
                        {fill.is_taker ? "Taker" : "Maker"}
                      </span>
                    )}
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Pagination controls */}
      {totalPages > 1 && (
        <motion.div variants={itemVariants} className="flex items-center justify-center gap-2 pt-4">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className={cn(
              "p-2 rounded-lg transition-colors",
              currentPage === 1
                ? "text-noir-600 cursor-not-allowed"
                : "text-noir-400 hover:text-noir-200 hover:bg-noir-800/50"
            )}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          {pageNumbers.map((num, idx) =>
            num === "..." ? (
              <span key={`ellipsis-${idx}`} className="px-2 text-noir-500">
                ...
              </span>
            ) : (
              <button
                key={num}
                onClick={() => setCurrentPage(num)}
                className={cn(
                  "px-3 py-1.5 text-sm font-mono rounded-lg transition-colors",
                  currentPage === num
                    ? "bg-copper-500/20 text-copper-400"
                    : "text-noir-400 hover:text-noir-200 hover:bg-noir-800/50"
                )}
              >
                {num}
              </button>
            )
          )}

          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className={cn(
              "p-2 rounded-lg transition-colors",
              currentPage === totalPages
                ? "text-noir-600 cursor-not-allowed"
                : "text-noir-400 hover:text-noir-200 hover:bg-noir-800/50"
            )}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </motion.div>
      )}
    </motion.div>
  );
}
