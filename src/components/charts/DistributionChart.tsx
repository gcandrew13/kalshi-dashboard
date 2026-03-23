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
import { TradeDistribution } from "@/lib/kalshi-types";
import { formatCurrency } from "@/lib/utils";

interface DistributionChartProps {
  data: TradeDistribution[];
  height?: number;
}

// Theme colors
const PROFIT_COLOR = "#10b981";
const LOSS_COLOR = "#ef4444";
const NEUTRAL_COLOR = "#5a5e66";
const GRID_COLOR = "#18191c";
const TEXT_COLOR = "#5a5e66";
const TOOLTIP_BG = "#111214";

// Bucket order for consistent display
const BUCKET_ORDER = [
  "< -$50",
  "-$50 to -$25",
  "-$25 to -$10",
  "-$10 to $0",
  "$0 to $10",
  "$10 to $25",
  "$25 to $50",
  "> $50",
];

export function DistributionChart({ data, height = 280 }: DistributionChartProps) {
  // Process and sort data by bucket order
  const chartData = React.useMemo(() => {
    if (!data || data.length === 0) return [];

    // Create a map for quick lookup
    const dataMap = new Map(data.map((item) => [item.bucket, item]));

    // Build chart data in order, including empty buckets
    return BUCKET_ORDER.map((bucket) => {
      const item = dataMap.get(bucket);
      const isLoss = bucket.includes("-$") || bucket.includes("< -");
      const isProfit = bucket.includes("> $") || (bucket.includes("$") && !bucket.includes("-") && bucket !== "$0 to $10");

      return {
        bucket,
        shortLabel: bucket.replace(" to ", "-").replace("< ", "<").replace("> ", ">"),
        count: item?.count || 0,
        total_pnl: item?.total_pnl || 0,
        color: isLoss ? LOSS_COLOR : isProfit ? PROFIT_COLOR : NEUTRAL_COLOR,
      };
    });
  }, [data]);

  // Custom tooltip
  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ payload: typeof chartData[0] }> }) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      return (
        <div
          className="rounded-lg border border-noir-600 p-3 shadow-xl"
          style={{ backgroundColor: TOOLTIP_BG }}
        >
          <p className="font-sans text-sm font-medium text-noir-100 mb-1">
            {item.bucket}
          </p>
          <p className="font-mono text-sm text-noir-200">
            {item.count} trades
          </p>
          <p
            className="font-mono text-xs mt-1"
            style={{ color: item.total_pnl >= 0 ? PROFIT_COLOR : LOSS_COLOR }}
          >
            Total: {formatCurrency(item.total_pnl)}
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
        <p className="text-sm text-noir-500">No distribution data available</p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={chartData}
        margin={{ top: 10, right: 10, left: 10, bottom: 20 }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke={GRID_COLOR}
          vertical={false}
        />
        <XAxis
          dataKey="shortLabel"
          stroke={TEXT_COLOR}
          tick={{ fill: TEXT_COLOR, fontSize: 10, fontFamily: "'JetBrains Mono', monospace" }}
          axisLine={{ stroke: GRID_COLOR }}
          tickLine={{ stroke: GRID_COLOR }}
          angle={-45}
          textAnchor="end"
          height={50}
        />
        <YAxis
          stroke={TEXT_COLOR}
          tick={{ fill: TEXT_COLOR, fontSize: 11, fontFamily: "'JetBrains Mono', monospace" }}
          axisLine={{ stroke: GRID_COLOR }}
          tickLine={{ stroke: GRID_COLOR }}
          allowDecimals={false}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(184, 115, 51, 0.1)" }} />
        <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={40}>
          {chartData.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={entry.color}
              fillOpacity={entry.count > 0 ? 0.85 : 0.2}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
