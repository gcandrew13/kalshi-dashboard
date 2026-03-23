"use client";

import * as React from "react";
import { createChart, IChartApi, ISeriesApi, AreaSeries, ColorType, Time } from "lightweight-charts";
import { EquityPoint } from "@/lib/kalshi-types";
import { formatCurrency } from "@/lib/utils";

interface EquityCurveChartProps {
  data: EquityPoint[];
  height?: number;
  showPnL?: boolean; // Show P&L line instead of equity
}

export function EquityCurveChart({ data, height = 280, showPnL = true }: EquityCurveChartProps) {
  const chartContainerRef = React.useRef<HTMLDivElement>(null);
  const chartRef = React.useRef<IChartApi | null>(null);
  const seriesRef = React.useRef<ISeriesApi<"Area"> | null>(null);

  // Transform data for lightweight-charts
  const chartData = React.useMemo(() => {
    if (!data || data.length === 0) return [];

    return data
      .map((point) => ({
        time: Math.floor(point.timestamp / 1000) as Time, // Convert ms to seconds
        value: (showPnL ? point.pnl : point.equity) / 100, // Convert cents to dollars
      }))
      .sort((a, b) => (a.time as number) - (b.time as number));
  }, [data, showPnL]);

  // Determine if overall trend is positive or negative
  const isPositive = React.useMemo(() => {
    if (chartData.length < 2) return true;
    return chartData[chartData.length - 1].value >= chartData[0].value;
  }, [chartData]);

  // Initialize chart
  React.useEffect(() => {
    if (!chartContainerRef.current) return;

    // Theme colors from CSS variables
    const profitColor = "#10b981"; // profit-400
    const lossColor = "#ef4444"; // loss-400
    const backgroundColor = "#0c0d0f"; // noir-900
    const textColor = "#5a5e66"; // noir-300
    const gridColor = "#18191c"; // noir-700

    const chart = createChart(chartContainerRef.current, {
      width: chartContainerRef.current.clientWidth,
      height,
      layout: {
        background: { type: ColorType.Solid, color: backgroundColor },
        textColor: textColor,
        fontFamily: "'JetBrains Mono', monospace",
      },
      grid: {
        vertLines: { color: gridColor, style: 1 },
        horzLines: { color: gridColor, style: 1 },
      },
      crosshair: {
        mode: 1,
        vertLine: {
          color: "#b87333", // copper-500
          width: 1,
          style: 2,
          labelBackgroundColor: "#18191c",
        },
        horzLine: {
          color: "#b87333",
          width: 1,
          style: 2,
          labelBackgroundColor: "#18191c",
        },
      },
      rightPriceScale: {
        borderColor: gridColor,
        scaleMargins: {
          top: 0.1,
          bottom: 0.1,
        },
      },
      timeScale: {
        borderColor: gridColor,
        timeVisible: true,
        secondsVisible: false,
      },
      handleScroll: {
        mouseWheel: true,
        pressedMouseMove: true,
        horzTouchDrag: true,
        vertTouchDrag: false,
      },
      handleScale: {
        axisPressedMouseMove: true,
        mouseWheel: true,
        pinch: true,
      },
    });

    // Add area series with gradient
    const lineColor = isPositive ? profitColor : lossColor;
    const topColor = isPositive ? "rgba(16, 185, 129, 0.4)" : "rgba(239, 68, 68, 0.4)";
    const bottomColor = isPositive ? "rgba(16, 185, 129, 0.02)" : "rgba(239, 68, 68, 0.02)";

    const series = chart.addSeries(AreaSeries, {
      lineColor,
      topColor,
      bottomColor,
      lineWidth: 2,
      crosshairMarkerVisible: true,
      crosshairMarkerRadius: 4,
      crosshairMarkerBorderColor: lineColor,
      crosshairMarkerBackgroundColor: backgroundColor,
      priceFormat: {
        type: "custom",
        formatter: (price: number) => formatCurrency(price * 100),
      },
    });

    chartRef.current = chart;
    seriesRef.current = series;

    // Set data
    if (chartData.length > 0) {
      series.setData(chartData);
      chart.timeScale().fitContent();
    }

    // Handle resize
    const handleResize = () => {
      if (chartContainerRef.current) {
        chart.applyOptions({ width: chartContainerRef.current.clientWidth });
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      chart.remove();
    };
  }, [height, isPositive]);

  // Update data when it changes
  React.useEffect(() => {
    if (seriesRef.current && chartData.length > 0) {
      seriesRef.current.setData(chartData);
      chartRef.current?.timeScale().fitContent();
    }
  }, [chartData]);

  // Handle empty state
  if (!data || data.length === 0) {
    return (
      <div
        className="flex items-center justify-center bg-noir-800/30 rounded-lg border border-noir-700/50"
        style={{ height }}
      >
        <p className="text-sm text-noir-500">No equity data available</p>
      </div>
    );
  }

  return (
    <div
      ref={chartContainerRef}
      className="w-full rounded-lg overflow-hidden"
      style={{ height }}
    />
  );
}
