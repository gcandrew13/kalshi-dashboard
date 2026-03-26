"use client";

import { useEffect, useCallback } from "react";
import { FillContext, formatAmericanOdds } from "@/lib/propprofessor-types";
import { cn } from "@/lib/utils";

interface FillContextModalProps {
  context: FillContext;
  onClose: () => void;
}

/**
 * Modal component for displaying detailed fill context and edge retention analysis.
 */
export function FillContextModal({ context, onClose }: FillContextModalProps) {
  // Close on escape key
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    },
    [onClose]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, []);

  const formatEdge = (edge: number | null | undefined) => {
    if (edge === null || edge === undefined) return "N/A";
    return `${edge > 0 ? "+" : ""}${edge.toFixed(2)}%`;
  };

  const formatRetention = (retention: number | null | undefined) => {
    if (retention === null || retention === undefined) return "N/A";
    return `${retention.toFixed(0)}%`;
  };

  const getEdgeClass = (edge: number | null | undefined) => {
    if (edge === null || edge === undefined) return "text-noir-400";
    if (edge > 3) return "text-green-400";
    if (edge > 0) return "text-copper-400";
    return "text-red-400";
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-noir-950/80 backdrop-blur-sm" />

      {/* Modal */}
      <div
        className={cn(
          "relative w-full max-w-2xl mx-4",
          "bg-noir-900 rounded-xl border border-noir-700",
          "shadow-2xl shadow-noir-950/50"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-noir-800">
          <div>
            <h2 className="text-lg font-semibold text-noir-100">Fill Context Analysis</h2>
            <p className="text-sm text-noir-400 mt-0.5">
              {context.ticker} · {new Date(context.fillTimestamp).toLocaleString()}
            </p>
          </div>
          <button
            onClick={onClose}
            className={cn(
              "p-2 rounded-lg transition-colors",
              "text-noir-400 hover:text-noir-100 hover:bg-noir-800"
            )}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Fill Details */}
          <div className="grid grid-cols-4 gap-4">
            <div className="p-3 rounded-lg bg-noir-800/50 border border-noir-700">
              <p className="text-xs text-noir-400 mb-1">Side</p>
              <p className={cn(
                "text-sm font-medium",
                context.fillSide === "yes" ? "text-green-400" : "text-red-400"
              )}>
                {context.fillSide.toUpperCase()}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-noir-800/50 border border-noir-700">
              <p className="text-xs text-noir-400 mb-1">Action</p>
              <p className="text-sm font-medium text-noir-100 capitalize">
                {context.fillAction}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-noir-800/50 border border-noir-700">
              <p className="text-xs text-noir-400 mb-1">Price</p>
              <p className="text-sm font-medium text-noir-100">
                {context.fillPrice}¢
              </p>
            </div>
            <div className="p-3 rounded-lg bg-noir-800/50 border border-noir-700">
              <p className="text-xs text-noir-400 mb-1">Mapping</p>
              <p className={cn(
                "text-sm font-medium",
                context.mappingStatus === "mapped" ? "text-green-400" : "text-noir-400"
              )}>
                {context.mappingStatus}
              </p>
            </div>
          </div>

          {/* Edge Analysis */}
          <div>
            <h3 className="text-sm font-medium text-noir-200 mb-3">Edge Analysis</h3>
            <div className="grid grid-cols-5 gap-4">
              <div className="p-4 rounded-lg bg-noir-800/50 border border-noir-700">
                <p className="text-xs text-noir-400 mb-2">Edge at Fill</p>
                <p className={cn("text-xl font-bold", getEdgeClass(context.edgeAtFill))}>
                  {formatEdge(context.edgeAtFill)}
                </p>
              </div>
              <div className="p-4 rounded-lg bg-noir-800/50 border border-noir-700">
                <p className="text-xs text-noir-400 mb-2">5s Retention</p>
                <p className="text-lg font-semibold text-noir-100">
                  {formatRetention(context.edgeRetained5s)}
                </p>
              </div>
              <div className="p-4 rounded-lg bg-noir-800/50 border border-noir-700">
                <p className="text-xs text-noir-400 mb-2">10s Retention</p>
                <p className="text-lg font-semibold text-noir-100">
                  {formatRetention(context.edgeRetained10s)}
                </p>
              </div>
              <div className="p-4 rounded-lg bg-noir-800/50 border border-noir-700">
                <p className="text-xs text-noir-400 mb-2">15s Retention</p>
                <p className="text-lg font-semibold text-noir-100">
                  {formatRetention(context.edgeRetained15s)}
                </p>
              </div>
              <div className="p-4 rounded-lg bg-noir-800/50 border border-noir-700">
                <p className="text-xs text-noir-400 mb-2">30s Retention</p>
                <p className="text-lg font-semibold text-noir-100">
                  {formatRetention(context.edgeRetained30s)}
                </p>
              </div>
            </div>
          </div>

          {/* Cross-Book Odds at Fill */}
          {context.snapshots && (
            <div>
              <h3 className="text-sm font-medium text-noir-200 mb-3">Cross-Book Odds at Fill</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-noir-400 border-b border-noir-700">
                      <th className="pb-2 font-medium">Book</th>
                      <th className="pb-2 font-medium text-center">Yes</th>
                      <th className="pb-2 font-medium text-center">No</th>
                      <th className="pb-2 font-medium text-center">Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-noir-800/50">
                      <td className="py-2 text-noir-100">Kalshi</td>
                      <td className="py-2 text-center text-noir-300">
                        {context.fillPrice}¢
                      </td>
                      <td className="py-2 text-center text-noir-300">
                        {100 - context.fillPrice}¢
                      </td>
                      <td className="py-2 text-center text-noir-400 text-xs">
                        At fill
                      </td>
                    </tr>
                    {context.snapshots.pinnaclePre && (
                      <tr className="border-b border-noir-800/50">
                        <td className="py-2 text-noir-100">Pinnacle</td>
                        <td className="py-2 text-center text-noir-300">
                          {/* Would show actual Pinnacle odds here */}
                          N/A
                        </td>
                        <td className="py-2 text-center text-noir-300">
                          N/A
                        </td>
                        <td className="py-2 text-center text-noir-400 text-xs">
                          Pre-fill
                        </td>
                      </tr>
                    )}
                    {context.snapshots.bookmakerPre && (
                      <tr className="border-b border-noir-800/50">
                        <td className="py-2 text-noir-100">BookMaker</td>
                        <td className="py-2 text-center text-noir-300">
                          N/A
                        </td>
                        <td className="py-2 text-center text-noir-300">
                          N/A
                        </td>
                        <td className="py-2 text-center text-noir-400 text-xs">
                          Pre-fill
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* PropProfessor Mapping Info */}
          {(context.ppGameId || context.ppSelectionId) && (
            <div>
              <h3 className="text-sm font-medium text-noir-200 mb-3">PropProfessor Mapping</h3>
              <div className="p-3 rounded-lg bg-noir-800/30 border border-noir-700">
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-noir-400">Game ID: </span>
                    <span className="text-noir-200 font-mono">{context.ppGameId || "N/A"}</span>
                  </div>
                  <div>
                    <span className="text-noir-400">Selection ID: </span>
                    <span className="text-noir-200 font-mono">{context.ppSelectionId || "N/A"}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-noir-800 flex justify-end gap-3">
          <button
            onClick={onClose}
            className={cn(
              "px-4 py-2 rounded-lg text-sm font-medium transition-all",
              "bg-noir-800 text-noir-200 border border-noir-700",
              "hover:bg-noir-700 hover:text-noir-100"
            )}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
