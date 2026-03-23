"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface GradientBorderProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  animated?: boolean;
  glowOnHover?: boolean;
  borderWidth?: number;
  borderRadius?: string;
  gradient?: "copper" | "profit" | "loss" | "mixed";
}

const gradients = {
  copper: "from-copper-600 via-copper-400 to-copper-500",
  profit: "from-profit-500 via-profit-400 to-profit-500",
  loss: "from-loss-500 via-loss-400 to-loss-500",
  mixed: "from-copper-500 via-profit-400 to-copper-400",
};

export function GradientBorder({
  children,
  animated = true,
  glowOnHover = true,
  borderWidth = 1,
  borderRadius = "0.75rem",
  gradient = "copper",
  className,
  style,
  ...props
}: GradientBorderProps) {
  return (
    <div
      className={cn("relative group", className)}
      style={style}
      {...props}
    >
      {/* Gradient border layer */}
      <div
        className={cn(
          "absolute inset-0 rounded-[inherit] bg-gradient-to-r",
          gradients[gradient],
          animated && "bg-[length:200%_200%] animate-[gradient-shift_4s_ease_infinite]"
        )}
        style={{ borderRadius }}
      />

      {/* Glow effect on hover */}
      {glowOnHover && (
        <div
          className={cn(
            "absolute inset-0 rounded-[inherit] opacity-0 blur-xl transition-opacity duration-500",
            "group-hover:opacity-40",
            "bg-gradient-to-r",
            gradients[gradient]
          )}
          style={{ borderRadius }}
        />
      )}

      {/* Inner content container */}
      <div
        className="relative bg-noir-900 rounded-[inherit]"
        style={{
          borderRadius: `calc(${borderRadius} - ${borderWidth}px)`,
          margin: borderWidth,
        }}
      >
        {children}
      </div>
    </div>
  );
}

// Simpler border accent - just top edge
interface BorderAccentProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  position?: "top" | "left" | "bottom" | "right";
}

export function BorderAccent({
  children,
  position = "top",
  className,
  ...props
}: BorderAccentProps) {
  const positionClasses = {
    top: "before:inset-x-0 before:top-0 before:h-[2px] before:bg-gradient-to-r",
    bottom: "before:inset-x-0 before:bottom-0 before:h-[2px] before:bg-gradient-to-r",
    left: "before:inset-y-0 before:left-0 before:w-[2px] before:bg-gradient-to-b",
    right: "before:inset-y-0 before:right-0 before:w-[2px] before:bg-gradient-to-b",
  };

  return (
    <div
      className={cn(
        "relative",
        "before:absolute before:from-transparent before:via-copper-500 before:to-transparent",
        positionClasses[position],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

// Corner accents for editorial feel
interface CornerAccentsProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  size?: number;
}

export function CornerAccents({
  children,
  size = 16,
  className,
  ...props
}: CornerAccentsProps) {
  return (
    <div className={cn("relative", className)} {...props}>
      {/* Top-left corner */}
      <div
        className="absolute top-0 left-0 border-l border-t border-copper-500/60"
        style={{ width: size, height: size }}
      />
      {/* Top-right corner */}
      <div
        className="absolute top-0 right-0 border-r border-t border-copper-500/60"
        style={{ width: size, height: size }}
      />
      {/* Bottom-left corner */}
      <div
        className="absolute bottom-0 left-0 border-l border-b border-copper-500/60"
        style={{ width: size, height: size }}
      />
      {/* Bottom-right corner */}
      <div
        className="absolute bottom-0 right-0 border-r border-b border-copper-500/60"
        style={{ width: size, height: size }}
      />
      {children}
    </div>
  );
}
