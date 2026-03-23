"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface AnimatedNumberProps {
  value: number;
  format?: "currency" | "percent" | "number" | "compact";
  decimals?: number;
  className?: string;
  duration?: number;
}

function formatValue(
  value: number,
  format: AnimatedNumberProps["format"],
  decimals: number
): string {
  switch (format) {
    case "currency":
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(value / 100); // Assuming cents
    case "percent":
      return `${value.toFixed(decimals)}%`;
    case "compact":
      if (Math.abs(value) >= 1000000) {
        return `${(value / 1000000).toFixed(1)}M`;
      }
      if (Math.abs(value) >= 1000) {
        return `${(value / 1000).toFixed(1)}K`;
      }
      return value.toFixed(decimals);
    default:
      return value.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      });
  }
}

export function AnimatedNumber({
  value,
  format = "number",
  decimals = 2,
  className,
  duration = 0.4,
}: AnimatedNumberProps) {
  const formattedValue = formatValue(value, format, decimals);
  const characters = formattedValue.split("");

  return (
    <span
      className={cn(
        "inline-flex font-mono tabular-nums",
        className
      )}
    >
      <AnimatePresence mode="popLayout">
        {characters.map((char, index) => (
          <motion.span
            key={`${index}-${char}`}
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -10, opacity: 0 }}
            transition={{
              duration: duration * 0.5,
              delay: index * 0.02,
              ease: [0.25, 0.1, 0.25, 1],
            }}
            className="inline-block"
            style={{
              // Ensure consistent width for numbers
              width: /\d/.test(char) ? "0.6em" : undefined,
              textAlign: "center",
            }}
          >
            {char}
          </motion.span>
        ))}
      </AnimatePresence>
    </span>
  );
}

// Variant that shows direction with color
interface AnimatedPnLProps extends AnimatedNumberProps {
  showSign?: boolean;
}

export function AnimatedPnL({
  value,
  showSign = true,
  className,
  ...props
}: AnimatedPnLProps) {
  const isPositive = value >= 0;
  const isZero = value === 0;

  const displayValue = Math.abs(value);
  const prefix = showSign ? (isPositive && !isZero ? "+" : isZero ? "" : "-") : "";

  return (
    <span
      className={cn(
        "inline-flex items-center",
        isZero
          ? "text-noir-400"
          : isPositive
          ? "text-profit-400"
          : "text-loss-400",
        className
      )}
    >
      {prefix && (
        <motion.span
          key={prefix}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="mr-px"
        >
          {prefix}
        </motion.span>
      )}
      <AnimatedNumber value={displayValue} {...props} />
    </span>
  );
}

// Large hero number for dashboards
interface HeroNumberProps {
  value: number;
  label?: string;
  format?: AnimatedNumberProps["format"];
  trend?: "up" | "down" | "neutral";
}

export function HeroNumber({
  value,
  label,
  format = "currency",
  trend,
}: HeroNumberProps) {
  const isPositive = value >= 0;

  return (
    <div className="flex flex-col">
      {label && (
        <span className="text-xs font-sans uppercase tracking-wider text-noir-400 mb-1">
          {label}
        </span>
      )}
      <div className="flex items-baseline gap-2">
        <AnimatedPnL
          value={value}
          format={format}
          className="text-3xl md:text-4xl font-medium"
        />
        {trend && trend !== "neutral" && (
          <motion.span
            initial={{ scale: 0, rotate: trend === "up" ? -45 : 45 }}
            animate={{ scale: 1, rotate: 0 }}
            className={cn(
              "text-lg",
              trend === "up" ? "text-profit-400" : "text-loss-400"
            )}
          >
            {trend === "up" ? "↑" : "↓"}
          </motion.span>
        )}
      </div>
    </div>
  );
}
