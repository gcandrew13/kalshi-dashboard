"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils";

interface PnLCellProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number; // Value in cents
  showSign?: boolean;
  showFlash?: boolean;
  size?: "sm" | "default" | "lg" | "xl";
  format?: "currency" | "percent" | "number";
}

const sizeClasses = {
  sm: "text-xs",
  default: "text-sm",
  lg: "text-base",
  xl: "text-xl",
};

export function PnLCell({
  value,
  showSign = true,
  showFlash = true,
  size = "default",
  format = "currency",
  className,
  ...props
}: PnLCellProps) {
  const [flashClass, setFlashClass] = React.useState<string>("");
  const prevValueRef = React.useRef<number>(value);

  // Format the value based on format type
  const formattedValue = React.useMemo(() => {
    if (format === "currency") {
      const abs = Math.abs(value);
      const formatted = formatCurrency(abs);
      if (showSign) {
        return value >= 0 ? `+${formatted}` : `-${formatted.replace("-", "")}`;
      }
      return value >= 0 ? formatted : `-${formatted.replace("-", "")}`;
    }
    if (format === "percent") {
      const percent = value.toFixed(1);
      return showSign && value >= 0 ? `+${percent}%` : `${percent}%`;
    }
    // number format
    const formatted = Math.abs(value).toLocaleString();
    if (showSign) {
      return value >= 0 ? `+${formatted}` : `-${formatted}`;
    }
    return value >= 0 ? formatted : `-${formatted}`;
  }, [value, showSign, format]);

  // Flash animation on value change
  React.useEffect(() => {
    if (!showFlash) return;

    const prevValue = prevValueRef.current;
    if (prevValue !== value) {
      const direction = value > prevValue ? "up" : "down";
      setFlashClass(direction === "up" ? "pnl-flash-up" : "pnl-flash-down");

      const timer = setTimeout(() => {
        setFlashClass("");
      }, 600);

      prevValueRef.current = value;
      return () => clearTimeout(timer);
    }
  }, [value, showFlash]);

  const isPositive = value >= 0;
  const isZero = value === 0;

  return (
    <div
      className={cn(
        "font-mono tabular-nums font-medium",
        sizeClasses[size],
        isZero
          ? "text-noir-400"
          : isPositive
          ? "text-profit-400"
          : "text-loss-400",
        flashClass,
        className
      )}
      {...props}
    >
      {formattedValue}
    </div>
  );
}

// Compact version for tables
interface PnLBadgeProps {
  value: number;
  className?: string;
}

export function PnLBadge({ value, className }: PnLBadgeProps) {
  const isPositive = value >= 0;
  const isZero = value === 0;

  return (
    <span
      className={cn(
        "inline-flex items-center px-1.5 py-0.5 rounded",
        "font-mono text-[11px] font-medium tabular-nums",
        isZero
          ? "bg-noir-800 text-noir-400"
          : isPositive
          ? "bg-profit-400/10 text-profit-400"
          : "bg-loss-400/10 text-loss-400",
        className
      )}
    >
      {isPositive && !isZero ? "+" : ""}
      {formatCurrency(value)}
    </span>
  );
}
