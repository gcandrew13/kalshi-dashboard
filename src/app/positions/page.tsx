"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { ArrowUpDown, ArrowUp, ArrowDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PnLCell } from "@/components/ui/PnLCell";
import { StatusDot } from "@/components/ui/StatusDot";
import { usePositions } from "@/hooks/usePositions";
import { formatCurrency } from "@/lib/utils";
import { calculateUnrealizedPnL, Position } from "@/lib/kalshi-types";
import { CrossBookOdds } from "@/components/cross-book";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.02,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.2,
      ease: [0.25, 0.1, 0.25, 1],
    },
  },
};

type SortKey = "side" | "ticker" | "qty" | "avgCost" | "totalCost" | "lastPrice" | "mktValue" | "pnl" | "return";
type SortDirection = "asc" | "desc";

interface EnrichedPosition extends Position {
  avgCost: number;
  mktValue: number;
  pnl: number;
  returnPct: number;
}

function enrichPosition(position: Position): EnrichedPosition {
  const qty = Math.abs(position.position);
  const avgCost = qty > 0 ? position.total_cost / qty : 0;
  const mktValue = qty * (position.position > 0 ? position.last_price : (100 - position.last_price));
  const pnl = calculateUnrealizedPnL(position);
  const returnPct = position.total_cost > 0 ? (pnl / position.total_cost) * 100 : 0;

  return {
    ...position,
    avgCost,
    mktValue,
    pnl,
    returnPct,
  };
}

export default function PositionsPage() {
  const { positions: allPositions, isLoading, error } = usePositions();
  const [filter, setFilter] = React.useState<"all" | "open" | "settled">("all");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [sortKey, setSortKey] = React.useState<SortKey>("pnl");
  const [sortDir, setSortDir] = React.useState<SortDirection>("desc");

  // Filter positions
  const filteredPositions = React.useMemo(() => {
    let positions = allPositions;

    // Filter by status
    if (filter === "open") {
      positions = positions.filter((p) => p.market_status === "open");
    } else if (filter === "settled") {
      positions = positions.filter((p) => p.market_status !== "open");
    }

    // Filter by search query
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      positions = positions.filter(
        (p) =>
          p.ticker.toLowerCase().includes(q) ||
          p.market_title.toLowerCase().includes(q)
      );
    }

    return positions;
  }, [allPositions, filter, searchQuery]);

  // Enrich and sort positions
  const enrichedPositions = React.useMemo(() => {
    const enriched = filteredPositions.map(enrichPosition);

    // Sort
    enriched.sort((a, b) => {
      let comparison = 0;
      switch (sortKey) {
        case "side":
          comparison = (a.position > 0 ? 1 : -1) - (b.position > 0 ? 1 : -1);
          break;
        case "ticker":
          comparison = a.ticker.localeCompare(b.ticker);
          break;
        case "qty":
          comparison = Math.abs(a.position) - Math.abs(b.position);
          break;
        case "avgCost":
          comparison = a.avgCost - b.avgCost;
          break;
        case "totalCost":
          comparison = a.total_cost - b.total_cost;
          break;
        case "lastPrice":
          comparison = a.last_price - b.last_price;
          break;
        case "mktValue":
          comparison = a.mktValue - b.mktValue;
          break;
        case "pnl":
          comparison = a.pnl - b.pnl;
          break;
        case "return":
          comparison = a.returnPct - b.returnPct;
          break;
      }
      return sortDir === "asc" ? comparison : -comparison;
    });

    return enriched;
  }, [filteredPositions, sortKey, sortDir]);

  // Calculate summary stats
  const stats = React.useMemo(() => {
    const totalUnrealized = allPositions.reduce(
      (sum, p) => sum + calculateUnrealizedPnL(p),
      0
    );
    const totalCost = allPositions.reduce((sum, p) => sum + p.total_cost, 0);
    const totalMktValue = allPositions.reduce(
      (sum, p) => sum + Math.abs(p.position) * (p.position > 0 ? p.last_price : (100 - p.last_price)),
      0
    );
    const openCount = allPositions.filter((p) => p.market_status === "open").length;
    return {
      total: allPositions.length,
      open: openCount,
      settled: allPositions.length - openCount,
      unrealizedPnL: totalUnrealized,
      totalCost,
      totalMktValue,
    };
  }, [allPositions]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  const SortIcon = ({ column }: { column: SortKey }) => {
    if (sortKey !== column) {
      return <ArrowUpDown className="h-3 w-3 text-noir-600" />;
    }
    return sortDir === "asc" ? (
      <ArrowUp className="h-3 w-3 text-copper-400" />
    ) : (
      <ArrowDown className="h-3 w-3 text-copper-400" />
    );
  };

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <Card className="p-6 text-center">
          <p className="text-loss-400">Failed to load positions</p>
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
          <h1 className="text-xl font-serif text-noir-100">Positions</h1>
          <p className="text-sm text-noir-500 mt-0.5">
            {stats.total} positions · {stats.open} open
          </p>
        </div>

        {/* Filter tabs */}
        <div className="flex items-center gap-1 p-1 rounded-lg bg-noir-800/50 border border-noir-700/50">
          {(["all", "open", "settled"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-3 py-1.5 text-xs font-mono uppercase tracking-wider rounded-md",
                "transition-all duration-200",
                filter === f
                  ? "bg-copper-500/20 text-copper-400"
                  : "text-noir-400 hover:text-noir-200"
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Search */}
      <motion.div variants={itemVariants} className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-noir-500" />
        <input
          type="text"
          placeholder="Search ticker or market..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className={cn(
            "pl-10 pr-4 py-2 w-full sm:w-72",
            "bg-noir-800/50 border border-noir-700/50 rounded-lg",
            "text-sm text-noir-200 placeholder:text-noir-500",
            "focus:outline-none focus:border-copper-500/50"
          )}
        />
      </motion.div>

      {/* Summary stats */}
      <motion.div variants={itemVariants}>
        <Card variant="elevated" className="p-4">
          <div className="flex items-center gap-6 lg:gap-8 flex-wrap">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-noir-500">
                Positions
              </span>
              <p className="text-xl font-mono text-noir-100">{stats.total}</p>
            </div>
            <div className="h-8 w-px bg-gradient-to-b from-transparent via-noir-600 to-transparent" />
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-noir-500">
                Open
              </span>
              <p className="text-xl font-mono text-copper-400">{stats.open}</p>
            </div>
            <div className="h-8 w-px bg-gradient-to-b from-transparent via-noir-600 to-transparent" />
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-noir-500">
                Total Cost
              </span>
              <p className="text-xl font-mono text-noir-300">
                {formatCurrency(stats.totalCost)}
              </p>
            </div>
            <div className="h-8 w-px bg-gradient-to-b from-transparent via-noir-600 to-transparent" />
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-noir-500">
                Mkt Value
              </span>
              <p className="text-xl font-mono text-noir-300">
                {formatCurrency(stats.totalMktValue)}
              </p>
            </div>
            <div className="h-8 w-px bg-gradient-to-b from-transparent via-noir-600 to-transparent" />
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-noir-500">
                Unrealized P&L
              </span>
              <PnLCell value={stats.unrealizedPnL} size="lg" />
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Positions table */}
      {isLoading ? (
        <div className="space-y-2">
          {[...Array(8)].map((_, i) => (
            <Card key={i} className="p-4 animate-pulse">
              <div className="flex items-center gap-4">
                <div className="h-6 w-12 bg-noir-700 rounded" />
                <div className="flex-1">
                  <div className="h-4 w-48 bg-noir-700 rounded mb-2" />
                  <div className="h-3 w-32 bg-noir-800 rounded" />
                </div>
                <div className="h-5 w-20 bg-noir-700 rounded" />
              </div>
            </Card>
          ))}
        </div>
      ) : enrichedPositions.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-noir-500">No positions found</p>
        </Card>
      ) : (
        <motion.div variants={itemVariants}>
          <Card className="overflow-hidden border-noir-700/50">
            <div className="overflow-x-auto">
              <table className="w-full font-mono text-sm">
                {/* Table header */}
                <thead className="bg-noir-800/80 border-b border-noir-700/50 sticky top-0">
                  <tr>
                    <th className="px-3 py-2.5 text-left">
                      <button
                        onClick={() => handleSort("side")}
                        className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-noir-400 hover:text-noir-200"
                      >
                        Side <SortIcon column="side" />
                      </button>
                    </th>
                    <th className="px-3 py-2.5 text-left">
                      <button
                        onClick={() => handleSort("ticker")}
                        className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-noir-400 hover:text-noir-200"
                      >
                        Market <SortIcon column="ticker" />
                      </button>
                    </th>
                    <th className="px-3 py-2.5 text-right">
                      <button
                        onClick={() => handleSort("qty")}
                        className="flex items-center gap-1 justify-end text-[10px] uppercase tracking-wider text-noir-400 hover:text-noir-200 w-full"
                      >
                        Qty <SortIcon column="qty" />
                      </button>
                    </th>
                    <th className="px-3 py-2.5 text-right">
                      <button
                        onClick={() => handleSort("avgCost")}
                        className="flex items-center gap-1 justify-end text-[10px] uppercase tracking-wider text-noir-400 hover:text-noir-200 w-full"
                      >
                        Avg Cost <SortIcon column="avgCost" />
                      </button>
                    </th>
                    <th className="px-3 py-2.5 text-right">
                      <button
                        onClick={() => handleSort("totalCost")}
                        className="flex items-center gap-1 justify-end text-[10px] uppercase tracking-wider text-noir-400 hover:text-noir-200 w-full"
                      >
                        Total Cost <SortIcon column="totalCost" />
                      </button>
                    </th>
                    <th className="px-3 py-2.5 text-right">
                      <button
                        onClick={() => handleSort("lastPrice")}
                        className="flex items-center gap-1 justify-end text-[10px] uppercase tracking-wider text-noir-400 hover:text-noir-200 w-full"
                      >
                        Last <SortIcon column="lastPrice" />
                      </button>
                    </th>
                    <th className="px-3 py-2.5 text-center">
                      <span className="text-[10px] uppercase tracking-wider text-noir-400">
                        Sharp Odds
                      </span>
                    </th>
                    <th className="px-3 py-2.5 text-right">
                      <button
                        onClick={() => handleSort("mktValue")}
                        className="flex items-center gap-1 justify-end text-[10px] uppercase tracking-wider text-noir-400 hover:text-noir-200 w-full"
                      >
                        Mkt Value <SortIcon column="mktValue" />
                      </button>
                    </th>
                    <th className="px-3 py-2.5 text-right">
                      <button
                        onClick={() => handleSort("pnl")}
                        className="flex items-center gap-1 justify-end text-[10px] uppercase tracking-wider text-noir-400 hover:text-noir-200 w-full"
                      >
                        P&L <SortIcon column="pnl" />
                      </button>
                    </th>
                    <th className="px-3 py-2.5 text-right">
                      <button
                        onClick={() => handleSort("return")}
                        className="flex items-center gap-1 justify-end text-[10px] uppercase tracking-wider text-noir-400 hover:text-noir-200 w-full"
                      >
                        Return % <SortIcon column="return" />
                      </button>
                    </th>
                    <th className="px-3 py-2.5 text-center">
                      <span className="text-[10px] uppercase tracking-wider text-noir-400">
                        Status
                      </span>
                    </th>
                  </tr>
                </thead>
                {/* Table body */}
                <tbody className="divide-y divide-noir-800/50">
                  {enrichedPositions.map((position, index) => (
                    <tr
                      key={`${position.ticker}-${position.account_id || 'default'}-${index}`}
                      className="hover:bg-noir-800/30 transition-colors"
                    >
                      {/* Side */}
                      <td className="px-3 py-2.5">
                        <Badge
                          variant={position.position > 0 ? "yes" : "no"}
                          size="sm"
                          className="w-10 justify-center"
                        >
                          {position.position > 0 ? "YES" : "NO"}
                        </Badge>
                      </td>
                      {/* Market */}
                      <td className="px-3 py-2.5 max-w-[280px]">
                        <div className="truncate text-noir-200" title={position.market_title}>
                          {position.market_title || position.ticker}
                        </div>
                        <div className="text-[10px] text-noir-500 truncate">
                          {position.ticker}
                        </div>
                      </td>
                      {/* Qty */}
                      <td className="px-3 py-2.5 text-right text-noir-200 tabular-nums">
                        {Math.abs(position.position)}
                      </td>
                      {/* Avg Cost */}
                      <td className="px-3 py-2.5 text-right text-noir-300 tabular-nums">
                        {position.avgCost.toFixed(1)}¢
                      </td>
                      {/* Total Cost */}
                      <td className="px-3 py-2.5 text-right text-noir-300 tabular-nums">
                        {formatCurrency(position.total_cost)}
                      </td>
                      {/* Last Price */}
                      <td className="px-3 py-2.5 text-right text-copper-400 tabular-nums">
                        {position.position > 0 ? position.last_price : (100 - position.last_price)}¢
                      </td>
                      {/* Sharp Odds (Cross-Book) */}
                      <td className="px-3 py-2.5">
                        <CrossBookOdds ticker={position.ticker} compact />
                      </td>
                      {/* Market Value */}
                      <td className="px-3 py-2.5 text-right text-noir-200 tabular-nums">
                        {formatCurrency(position.mktValue)}
                      </td>
                      {/* P&L */}
                      <td className="px-3 py-2.5 text-right">
                        <span
                          className={cn(
                            "tabular-nums",
                            position.pnl >= 0 ? "text-profit-400" : "text-loss-400"
                          )}
                        >
                          {position.pnl >= 0 ? "+" : ""}
                          {formatCurrency(position.pnl)}
                        </span>
                      </td>
                      {/* Return % */}
                      <td className="px-3 py-2.5 text-right">
                        <span
                          className={cn(
                            "tabular-nums",
                            position.returnPct >= 0 ? "text-profit-400" : "text-loss-400"
                          )}
                        >
                          {position.returnPct >= 0 ? "+" : ""}
                          {position.returnPct.toFixed(1)}%
                        </span>
                      </td>
                      {/* Status */}
                      <td className="px-3 py-2.5">
                        <div className="flex justify-center">
                          <StatusDot
                            status={position.market_status === "open" ? "live" : "offline"}
                            size="sm"
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
}
