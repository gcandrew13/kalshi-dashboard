"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type StatusType = "live" | "offline" | "connecting" | "error";

interface StatusDotProps extends React.HTMLAttributes<HTMLDivElement> {
  status: StatusType;
  size?: "sm" | "default" | "lg";
  showLabel?: boolean;
  label?: string;
}

const statusConfig: Record<StatusType, { color: string; pulse: boolean; label: string }> = {
  live: {
    color: "bg-profit-400",
    pulse: true,
    label: "Live",
  },
  offline: {
    color: "bg-loss-400",
    pulse: false,
    label: "Offline",
  },
  connecting: {
    color: "bg-copper-400",
    pulse: true,
    label: "Connecting",
  },
  error: {
    color: "bg-loss-400",
    pulse: false,
    label: "Error",
  },
};

const sizeConfig = {
  sm: {
    dot: "h-1.5 w-1.5",
    ring: "h-3 w-3",
    text: "text-[10px]",
  },
  default: {
    dot: "h-2 w-2",
    ring: "h-4 w-4",
    text: "text-xs",
  },
  lg: {
    dot: "h-2.5 w-2.5",
    ring: "h-5 w-5",
    text: "text-sm",
  },
};

export function StatusDot({
  status,
  size = "default",
  showLabel = false,
  label,
  className,
  ...props
}: StatusDotProps) {
  const config = statusConfig[status];
  const sizeStyles = sizeConfig[size];

  return (
    <div
      className={cn("flex items-center gap-2", className)}
      {...props}
    >
      <div className="relative flex items-center justify-center">
        {/* Pulsing ring for live/connecting status */}
        {config.pulse && (
          <span
            className={cn(
              "absolute rounded-full opacity-40",
              sizeStyles.ring,
              config.color,
              "animate-ping"
            )}
            style={{ animationDuration: status === "connecting" ? "1s" : "2s" }}
          />
        )}

        {/* Core dot */}
        <span
          className={cn(
            "relative rounded-full",
            sizeStyles.dot,
            config.color,
            // Glow effect
            status === "live" && "shadow-[0_0_8px_rgba(16,185,129,0.6)]",
            status === "connecting" && "shadow-[0_0_8px_rgba(205,127,50,0.6)]",
            status === "error" && "shadow-[0_0_6px_rgba(239,68,68,0.5)]"
          )}
        />
      </div>

      {showLabel && (
        <span
          className={cn(
            "font-mono uppercase tracking-wider",
            sizeStyles.text,
            status === "live" && "text-profit-400",
            status === "offline" && "text-noir-500",
            status === "connecting" && "text-copper-400",
            status === "error" && "text-loss-400"
          )}
        >
          {label || config.label}
        </span>
      )}
    </div>
  );
}
