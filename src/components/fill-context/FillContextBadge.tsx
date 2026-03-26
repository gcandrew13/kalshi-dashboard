"use client";

import { useState } from "react";
import { useFillContext } from "@/hooks/useFillContext";
import { FillContextModal } from "./FillContextModal";
import { cn } from "@/lib/utils";

interface FillContextBadgeProps {
  fillId: string;
  accountId?: string;
  className?: string;
}

/**
 * Badge component that displays fill context status and opens modal on click.
 */
export function FillContextBadge({ fillId, accountId, className }: FillContextBadgeProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { context, isLoading, error } = useFillContext(fillId, accountId);

  // Determine badge style based on status
  const getStatusStyle = () => {
    if (isLoading) {
      return "bg-noir-700/50 text-noir-400 border-noir-600";
    }

    if (error || !context) {
      return "bg-noir-800/50 text-noir-500 border-noir-700";
    }

    switch (context.dataStatus) {
      case "complete":
        // Color based on edge retention
        if (context.edgeAtFill !== undefined && context.edgeAtFill !== null) {
          if (context.edgeAtFill > 3) {
            return "bg-green-500/20 text-green-400 border-green-500/30";
          } else if (context.edgeAtFill > 0) {
            return "bg-copper-500/20 text-copper-400 border-copper-500/30";
          } else {
            return "bg-red-500/20 text-red-400 border-red-500/30";
          }
        }
        return "bg-copper-500/20 text-copper-400 border-copper-500/30";

      case "fetching":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30 animate-pulse";

      case "no_data":
        return "bg-noir-800/50 text-noir-500 border-noir-700";

      case "error":
        return "bg-red-500/20 text-red-400 border-red-500/30";

      default:
        return "bg-noir-800/50 text-noir-500 border-noir-700";
    }
  };

  // Get badge text
  const getBadgeText = () => {
    if (isLoading) return "...";

    if (error || !context) return "N/A";

    switch (context.dataStatus) {
      case "complete":
        if (context.edgeAtFill !== undefined && context.edgeAtFill !== null) {
          return `${context.edgeAtFill > 0 ? "+" : ""}${context.edgeAtFill.toFixed(1)}%`;
        }
        return "Edge";

      case "fetching":
        return "...";

      case "no_data":
        return "N/A";

      case "error":
        return "Err";

      default:
        return "N/A";
    }
  };

  const handleClick = () => {
    if (context && context.dataStatus === "complete") {
      setIsModalOpen(true);
    }
  };

  const isClickable = context && context.dataStatus === "complete";

  return (
    <>
      <button
        onClick={handleClick}
        disabled={!isClickable}
        className={cn(
          "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium transition-all",
          "border",
          getStatusStyle(),
          isClickable && "cursor-pointer hover:opacity-80",
          !isClickable && "cursor-default",
          className
        )}
        title={context?.dataStatus === "error" ? context.errorMessage : undefined}
      >
        {getBadgeText()}
      </button>

      {isModalOpen && context && (
        <FillContextModal
          context={context}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </>
  );
}
