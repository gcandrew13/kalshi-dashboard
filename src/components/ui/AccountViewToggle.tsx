"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { LayoutGrid, Users } from "lucide-react";

export type ViewMode = "aggregate" | "per-account";

interface AccountViewToggleProps {
  mode: ViewMode;
  onModeChange: (mode: ViewMode) => void;
  className?: string;
}

export function AccountViewToggle({
  mode,
  onModeChange,
  className,
}: AccountViewToggleProps) {
  return (
    <div className={cn("flex items-center gap-1 bg-noir-800 rounded-lg p-1", className)}>
      <button
        onClick={() => onModeChange("aggregate")}
        className={cn(
          "flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-sans font-medium rounded-md transition-all duration-200",
          mode === "aggregate"
            ? "bg-copper-500/20 text-copper-400 border border-copper-500/30"
            : "text-noir-400 hover:text-noir-200 hover:bg-noir-700/50"
        )}
        title="View aggregate data across all accounts"
      >
        <LayoutGrid className="w-3.5 h-3.5" />
        <span>Aggregate</span>
      </button>
      <button
        onClick={() => onModeChange("per-account")}
        className={cn(
          "flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-sans font-medium rounded-md transition-all duration-200",
          mode === "per-account"
            ? "bg-copper-500/20 text-copper-400 border border-copper-500/30"
            : "text-noir-400 hover:text-noir-200 hover:bg-noir-700/50"
        )}
        title="View data per account"
      >
        <Users className="w-3.5 h-3.5" />
        <span>Per Account</span>
      </button>
    </div>
  );
}
