"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { subDays } from "date-fns";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { PnLCell } from "@/components/ui/PnLCell";
import { DateRangePicker } from "@/components/ui/DateRangePicker";
import { AccountViewToggle, ViewMode } from "@/components/ui/AccountViewToggle";
import { EquityCurveChart, CategoryBarChart, DistributionChart } from "@/components/charts";
import { useAnalytics } from "@/hooks/useAnalytics";
import { formatCurrency } from "@/lib/utils";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.15,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: [0.25, 0.1, 0.25, 1],
    },
  },
};

// Stat card component
function StatCard({
  label,
  value,
  subValue,
  isPnL = false,
  accent = false,
}: {
  label: string;
  value: number | string;
  subValue?: string;
  isPnL?: boolean;
  accent?: boolean;
}) {
  return (
    <Card variant={accent ? "hero" : "elevated"} className={cn("p-5", accent && "border-copper-500/20")}>
      <div className="flex flex-col gap-1.5">
        <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-noir-500">
          {label}
        </span>
        {isPnL && typeof value === "number" ? (
          <PnLCell value={value} size="xl" />
        ) : (
          <span className={cn(
            "text-2xl font-mono font-medium tabular-nums",
            accent ? "text-copper-400" : "text-noir-100"
          )}>
            {typeof value === "number" ? formatCurrency(value) : value}
          </span>
        )}
        {subValue && (
          <span className="text-xs text-noir-500">{subValue}</span>
        )}
      </div>
    </Card>
  );
}

export default function AnalyticsPage() {
  // Date range state - default to last 30 days
  const [dateRange, setDateRange] = React.useState<{
    start: Date | null;
    end: Date | null;
  }>({
    start: subDays(new Date(), 30),
    end: new Date(),
  });

  // View mode state
  const [viewMode, setViewMode] = React.useState<ViewMode>("aggregate");

  // Fetch analytics data
  const { data, isLoading, error } = useAnalytics({
    startDate: dateRange.start || undefined,
    endDate: dateRange.end || undefined,
    viewMode,
  });

  const handleDateChange = (start: Date | null, end: Date | null) => {
    setDateRange({ start, end });
  };

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <Card className="p-6 text-center">
          <p className="text-loss-400">Failed to load analytics</p>
          <p className="text-sm text-noir-500 mt-2">{String(error)}</p>
        </Card>
      </div>
    );
  }

  // Extract analytics data from summary
  const summary = data?.summary;
  const totalPnL = summary?.total_pnl ?? 0;
  const realizedPnL = summary?.realized_pnl ?? 0;
  const unrealizedPnL = summary?.unrealized_pnl ?? 0;
  const winRate = (summary?.win_rate ?? 0) / 100; // Convert from percentage
  const totalTrades = (summary?.win_count ?? 0) + (summary?.loss_count ?? 0);
  const profitFactor = summary?.win_count && summary?.loss_count
    ? summary.win_count / summary.loss_count
    : 0;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Page header with controls */}
      <motion.div variants={itemVariants} className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-serif text-noir-100">Analytics</h1>
          <p className="text-sm text-noir-500 mt-0.5">
            Performance metrics and trading statistics
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <DateRangePicker
            startDate={dateRange.start}
            endDate={dateRange.end}
            onDateChange={handleDateChange}
          />
          <AccountViewToggle mode={viewMode} onModeChange={setViewMode} />
        </div>
      </motion.div>

      {/* Hero P&L card */}
      <motion.div variants={itemVariants}>
        <Card variant="hero" className="p-6 border-copper-500/20 relative overflow-hidden">
          {/* Gradient background */}
          <div className="absolute inset-0 bg-gradient-to-br from-copper-500/5 via-transparent to-transparent" />

          <div className="relative flex flex-col items-center text-center">
            <span className="text-xs font-mono uppercase tracking-[0.25em] text-copper-400/80 mb-2">
              Total P&L
            </span>
            {isLoading ? (
              <div className="h-10 w-36 bg-noir-700 rounded animate-pulse" />
            ) : (
              <PnLCell value={totalPnL} size="xl" className="text-3xl" />
            )}
          </div>
        </Card>
      </motion.div>

      {/* Stats grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="p-5 animate-pulse">
              <div className="h-3 w-20 bg-noir-700 rounded mb-3" />
              <div className="h-7 w-28 bg-noir-700 rounded" />
            </Card>
          ))}
        </div>
      ) : (
        <motion.div
          variants={containerVariants}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <motion.div variants={itemVariants}>
            <StatCard
              label="Realized P&L"
              value={realizedPnL}
              isPnL
            />
          </motion.div>
          <motion.div variants={itemVariants}>
            <StatCard
              label="Unrealized P&L"
              value={unrealizedPnL}
              isPnL
            />
          </motion.div>
          <motion.div variants={itemVariants}>
            <StatCard
              label="Win Rate"
              value={`${(winRate * 100).toFixed(1)}%`}
              subValue={`${totalTrades} total trades`}
              accent
            />
          </motion.div>
          <motion.div variants={itemVariants}>
            <StatCard
              label="Profit Factor"
              value={profitFactor.toFixed(2)}
            />
          </motion.div>
        </motion.div>
      )}

      {/* Equity Curve - Full Width */}
      <motion.div variants={itemVariants}>
        <Card className="p-5">
          <h3 className="text-sm font-medium text-noir-200 mb-4">
            Equity Curve
          </h3>
          {isLoading ? (
            <div className="h-72 flex items-center justify-center bg-noir-800/30 rounded-lg border border-noir-700/50">
              <div className="animate-pulse text-sm text-noir-500">Loading chart...</div>
            </div>
          ) : (
            <EquityCurveChart data={data?.equity_curve || []} height={288} />
          )}
        </Card>
      </motion.div>

      {/* Charts row - P&L by Category and Distribution */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="p-5">
          <h3 className="text-sm font-medium text-noir-200 mb-4">
            P&L by Category
          </h3>
          {isLoading ? (
            <div className="h-56 flex items-center justify-center bg-noir-800/30 rounded-lg border border-noir-700/50">
              <div className="animate-pulse text-sm text-noir-500">Loading chart...</div>
            </div>
          ) : (
            <CategoryBarChart data={data?.by_category || []} height={224} />
          )}
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-medium text-noir-200 mb-4">
            Trade Distribution
          </h3>
          {isLoading ? (
            <div className="h-56 flex items-center justify-center bg-noir-800/30 rounded-lg border border-noir-700/50">
              <div className="animate-pulse text-sm text-noir-500">Loading chart...</div>
            </div>
          ) : (
            <DistributionChart data={data?.trade_distribution || []} height={224} />
          )}
        </Card>
      </motion.div>
    </motion.div>
  );
}
