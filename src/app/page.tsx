"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { PnLCell } from "@/components/ui/PnLCell";
import { StatusDot } from "@/components/ui/StatusDot";
import { Badge } from "@/components/ui/badge";
import { useBalance } from "@/hooks/useBalance";
import { usePositions } from "@/hooks/usePositions";
import { formatCurrency } from "@/lib/utils";
import { calculateUnrealizedPnL } from "@/lib/kalshi-types";

// Stagger animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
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

// Hero stat card with refined styling
function StatCard({
  label,
  value,
  subValue,
  trend,
  variant = "default",
}: {
  label: string;
  value: string;
  subValue?: string;
  trend?: "up" | "down" | "neutral";
  variant?: "default" | "accent" | "hero";
}) {
  return (
    <Card
      variant={variant === "hero" ? "hero" : variant === "accent" ? "elevated" : "default"}
      className={cn(
        "p-5 relative overflow-hidden",
        variant === "hero" && "border-copper-500/20",
        variant === "accent" && "border-copper-500/10"
      )}
    >
      {/* Subtle gradient accent for hero */}
      {variant === "hero" && (
        <div className="absolute inset-0 bg-gradient-to-br from-copper-500/5 via-transparent to-transparent" />
      )}

      <div className="relative flex flex-col gap-1.5">
        <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-noir-500">
          {label}
        </span>
        <div className="flex items-baseline gap-2">
          <span
            className={cn(
              "text-2xl font-mono font-medium tabular-nums",
              variant === "hero" ? "text-copper-400" : "text-noir-100"
            )}
          >
            {value}
          </span>
          {trend && trend !== "neutral" && (
            <span
              className={cn(
                "text-xs font-mono",
                trend === "up" ? "text-profit-400" : "text-loss-400"
              )}
            >
              {trend === "up" ? "↑" : "↓"}
            </span>
          )}
        </div>
        {subValue && (
          <span className="text-xs text-noir-500">{subValue}</span>
        )}
      </div>
    </Card>
  );
}

// Quick stats grid
function QuickStatsGrid() {
  const { totals, isLoading: balanceLoading } = useBalance();
  const { positions, isLoading: positionsLoading } = usePositions();

  const balance = totals.balance;
  const portfolioValue = totals.portfolio_value;

  const openPositions = positions.filter(
    (pos) => pos.market_status === "open"
  ).length;

  if (balanceLoading || positionsLoading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="p-5 animate-pulse">
            <div className="h-3 w-16 bg-noir-700 rounded mb-3" />
            <div className="h-7 w-24 bg-noir-700 rounded" />
          </Card>
        ))}
      </div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-2 lg:grid-cols-4 gap-4"
    >
      <motion.div variants={itemVariants}>
        <StatCard
          label="Total Equity"
          value={formatCurrency(balance + portfolioValue)}
          variant="hero"
        />
      </motion.div>
      <motion.div variants={itemVariants}>
        <StatCard
          label="Cash Balance"
          value={formatCurrency(balance)}
        />
      </motion.div>
      <motion.div variants={itemVariants}>
        <StatCard
          label="Portfolio Value"
          value={formatCurrency(portfolioValue)}
          variant="accent"
        />
      </motion.div>
      <motion.div variants={itemVariants}>
        <StatCard
          label="Open Positions"
          value={openPositions.toString()}
          subValue={`${positions.length} total`}
        />
      </motion.div>
    </motion.div>
  );
}

// Recent positions list with refined styling
function RecentPositions() {
  const { positions, isLoading } = usePositions();

  // Get top 5 positions by absolute value
  const topPositions = [...positions]
    .sort((a, b) => Math.abs(b.position) - Math.abs(a.position))
    .slice(0, 5);

  if (isLoading) {
    return (
      <Card className="p-5">
        <div className="h-5 w-28 bg-noir-700 rounded mb-4 animate-pulse" />
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-14 bg-noir-800/50 rounded-lg animate-pulse" />
          ))}
        </div>
      </Card>
    );
  }

  return (
    <motion.div variants={itemVariants}>
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-noir-200">
            Top Positions
          </h3>
          <span className="text-xs text-noir-500 font-mono">
            {positions.length} total
          </span>
        </div>

        {topPositions.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm text-noir-500">No positions yet</p>
          </div>
        ) : (
          <div className="space-y-2">
            {topPositions.map((position, index) => (
              <motion.div
                key={`${position.ticker}-${position.account_id || 'default'}-${index}`}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={cn(
                  "flex items-center gap-3 p-3 rounded-lg",
                  "bg-noir-800/30 hover:bg-noir-800/50",
                  "transition-colors duration-200"
                )}
              >
                {/* Position side badge */}
                <Badge
                  variant={position.position > 0 ? "yes" : "no"}
                  size="sm"
                  className="w-10 justify-center"
                >
                  {position.position > 0 ? "YES" : "NO"}
                </Badge>

                {/* Position info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-noir-200 truncate">
                    {position.market_title || position.ticker}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-noir-500 font-mono">
                      {Math.abs(position.position)} contracts
                    </span>
                    <StatusDot
                      status={position.market_status === "open" ? "live" : "offline"}
                      size="sm"
                    />
                  </div>
                </div>

                {/* P&L */}
                <PnLCell
                  value={calculateUnrealizedPnL(position)}
                  size="sm"
                />
              </motion.div>
            ))}
          </div>
        )}
      </Card>
    </motion.div>
  );
}

// Activity placeholder
function ActivityFeed() {
  return (
    <motion.div variants={itemVariants}>
      <Card className="p-5 h-full">
        <h3 className="text-sm font-medium text-noir-200 mb-4">
          Recent Activity
        </h3>
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="w-10 h-10 rounded-full bg-noir-800/50 flex items-center justify-center mb-3">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              className="text-noir-500"
            >
              <path
                d="M12 8V12L15 15M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <p className="text-sm text-noir-500">
            Activity feed coming soon
          </p>
        </div>
      </Card>
    </motion.div>
  );
}

// Main dashboard page
export default function DashboardPage() {
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Page header */}
      <motion.div variants={itemVariants}>
        <h1 className="text-xl font-serif text-noir-100">Dashboard</h1>
        <p className="text-sm text-noir-500 mt-0.5">
          Portfolio overview and market insights
        </p>
      </motion.div>

      {/* Quick stats */}
      <QuickStatsGrid />

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Positions list - spans 2 columns */}
        <div className="lg:col-span-2">
          <RecentPositions />
        </div>

        {/* Activity feed */}
        <ActivityFeed />
      </div>
    </motion.div>
  );
}
