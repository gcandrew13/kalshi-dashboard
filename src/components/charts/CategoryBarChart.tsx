"use client";

import * as React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { PnLByCategory } from "@/lib/kalshi-types";
import { formatCurrency } from "@/lib/utils";

interface CategoryBarChartProps {
  data: PnLByCategory[];
  height?: number;
}

// Theme colors
const PROFIT_COLOR = "#10b981";
const LOSS_COLOR = "#ef4444";
const GRID_COLOR = "#18191c";
const TEXT_COLOR = "#5a5e66";
const TOOLTIP_BG = "#111214";

export function CategoryBarChart({ data, height = 280 }: CategoryBarChartProps) {
  // Sort data by absolute P&L value (descending)
  const sortedData = React.useMemo(() => {
    if (!data || data.length === 0) return [];

    return [...data]
      .sort((a, b) => Math.abs(b.pnl) - Math.abs(a.pnl))
      .map((item) => ({
        ...item,
        pnlDollars: item.pnl / 100, // Convert cents to dollars
        isPositive: item.pnl >= 0,
      }));
  }, [data]);

  // Custom tooltip
  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ payload: typeof sortedData[0] }> }) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      return (
        <div
          className="rounded-lg border border-noir-600 p-3 shadow-xl"
          style={{ backgroundColor: TOOLTIP_BG }}
        >
          <p className="font-sans text-sm font-medium text-noir-100 mb-1">
            {item.category}
          </p>
          <p
            className="font-mono text-sm"
            style={{ color: item.isPositive ? PROFIT_COLOR : LOSS_COLOR }}
          >
            {formatCurrency(item.pnl)}
          </p>
          <p className="font-mono text-xs text-noir-400 mt-1">
            {item.trade_count} trades
          </p>
        </div>
      );
    }
    return null;
  };

  // Handle empty state
  if (!data || data.length === 0) {
    return (
      <div
        className="flex items-center justify-center bg-noir-800/30 rounded-lg border border-noir-700/50"
        style={{ height }}
      >
        <p className="text-sm text-noir-500">No category data available</p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={sortedData}
        layout="vertical"
        margin={{ top: 10, right: 20, left: 10, bottom: 10 }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke={GRID_COLOR}
          horizontal={true}
          vertical={false}
        />
        <XAxis
          type="number"
          stroke={TEXT_COLOR}
          tick={{ fill: TEXT_COLOR, fontSize: 11, fontFamily: "'JetBrains Mono', monospace" }}
          tickFormatter={(value: number) => formatCurrency(value * 100)}
          axisLine={{ stroke: GRID_COLOR }}
          tickLine={{ stroke: GRID_COLOR }}
        />
        <YAxis
          dataKey="category"
          type="category"
          stroke={TEXT_COLOR}
          tick={{ fill: TEXT_COLOR, fontSize: 11, fontFamily: "'JetBrains Mono', monospace" }}
          width={80}
          axisLine={{ stroke: GRID_COLOR }}
          tickLine={false}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(184, 115, 51, 0.1)" }} />
        <Bar
          dataKey="pnlDollars"
          radius={[0, 4, 4, 0]}
          maxBarSize={24}
        >
          {sortedData.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={entry.isPositive ? PROFIT_COLOR : LOSS_COLOR}
              fillOpacity={0.85}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
