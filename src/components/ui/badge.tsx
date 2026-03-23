import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  [
    "inline-flex items-center justify-center",
    "rounded px-2 py-0.5",
    "font-mono text-[11px] font-medium uppercase tracking-wider",
    "border",
    "transition-all duration-200",
  ],
  {
    variants: {
      variant: {
        copper: [
          "bg-copper-500/15",
          "text-copper-300",
          "border-copper-500/30",
          "shadow-[0_0_8px_rgba(184,115,51,0.15)]",
        ],
        profit: [
          "bg-profit-400/12",
          "text-profit-300",
          "border-profit-400/25",
          "shadow-[0_0_8px_rgba(16,185,129,0.12)]",
        ],
        loss: [
          "bg-loss-400/12",
          "text-loss-300",
          "border-loss-400/25",
          "shadow-[0_0_8px_rgba(239,68,68,0.12)]",
        ],
        neutral: [
          "bg-noir-800",
          "text-noir-300",
          "border-noir-700",
        ],
        yes: [
          "bg-profit-400/15",
          "text-profit-400",
          "border-profit-400/30",
          "shadow-[0_0_10px_rgba(16,185,129,0.15)]",
        ],
        no: [
          "bg-loss-400/15",
          "text-loss-400",
          "border-loss-400/30",
          "shadow-[0_0_10px_rgba(239,68,68,0.15)]",
        ],
        open: [
          "bg-copper-500/12",
          "text-copper-400",
          "border-copper-500/25",
        ],
        closed: [
          "bg-noir-700",
          "text-noir-400",
          "border-noir-600",
        ],
        settled: [
          "bg-noir-800",
          "text-noir-500",
          "border-noir-700",
        ],
      },
      size: {
        default: "px-2 py-0.5 text-[11px]",
        sm: "px-1.5 py-px text-[10px]",
        lg: "px-3 py-1 text-xs",
      },
      glow: {
        true: "",
        false: "shadow-none",
      },
    },
    compoundVariants: [
      {
        variant: "profit",
        glow: true,
        className: "shadow-[0_0_12px_rgba(16,185,129,0.2)]",
      },
      {
        variant: "loss",
        glow: true,
        className: "shadow-[0_0_12px_rgba(239,68,68,0.2)]",
      },
      {
        variant: "copper",
        glow: true,
        className: "shadow-[0_0_12px_rgba(184,115,51,0.25)]",
      },
    ],
    defaultVariants: {
      variant: "neutral",
      size: "default",
      glow: true,
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, size, glow, ...props }: BadgeProps) {
  return (
    <div
      className={cn(badgeVariants({ variant, size, glow }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
